from odoo import http
from odoo.http import request
import json


class PartnerPortalQuotationController(http.Controller):
    @http.route('/sale/quotations', type='jsonrpc', auth='user', methods=['POST'])
    def get_quotations(self, **kwargs):
        quotations = request.env['sale.order'].search([('state', 'in', ['draft', 'sent'])])
        return quotations.read(['id', 'name', 'partner_id', 'user_id', 'amount_total', 'date_order', 'state', 'payment_term_id'])

    @http.route('/sale/quotations/<int:quotation_id>', type='jsonrpc', auth='user', methods=['POST'])
    def get_quotation_detail(self, quotation_id, **kwargs):
        quotation = request.env['sale.order'].browse(quotation_id)
        return {
            'id': quotation.id,
            'partner_id': quotation.partner_id.id,
            'user_id': quotation.user_id.id,
            'payment_term_id': quotation.payment_term_id.id,
            'date_order': quotation.date_order,
            'order_line': [
                {
                    'id': line.id,
                    'product_id': line.product_id.id,
                    'product_name': line.product_id.name,
                    'quantity': line.product_uom_qty,
                    'price_unit': line.price_unit,
                }
                for line in quotation.order_line
            ]
        }

    @http.route('/sale/quotations/create', type='jsonrpc', auth='user', methods=['POST'])
    def create_quotation(self, **kwargs):
        data = request.get_json_data()
        vals = {
            'partner_id': data.get('partner_id'),
            'user_id': data.get('user_id'),
            'payment_term_id': data.get('payment_term_id'),
            'order_line': [
                (0, 0, {
                    'product_id': line.get('product_id'),
                    'product_uom_qty': line.get('quantity'),
                    'price_unit': line.get('price_unit'),
                })
                for line in data.get('order_line', [])
            ]
        }
        quotation = request.env['sale.order'].create(vals)
        return {
            'id': quotation.id,
            'partner_id': quotation.partner_id.id,
            'user_id': quotation.user_id.id,
            'payment_term_id': quotation.payment_term_id.id,
            'order_line': [
                {
                    'id': line.id,
                    'product_id': line.product_id.id,
                    'product_name': line.product_id.name,
                    'quantity': line.product_uom_qty,
                    'price_unit': line.price_unit,
                }
                for line in quotation.order_line
            ]
        }

    @http.route('/sale/quotations/<int:quotation_id>/update', type='jsonrpc', auth='user', methods=['POST'])
    def update_quotation(self, quotation_id, **kwargs):
        quotation = request.env['sale.order'].browse(quotation_id)
        data = request.get_json_data()
        vals = {
            'partner_id': data.get('partner_id'),
            'user_id': data.get('user_id'),
            'payment_term_id': data.get('payment_term_id'),
            'date_order': data.get('date_order'),
        }
        quotation.write(vals)

        # Update order lines
        existing_line_ids = quotation.order_line.mapped('id')
        new_line_ids = [line.get('id') for line in data.get('order_line', []) if line.get('id')]

        # Delete removed lines
        for line_id in existing_line_ids:
            if line_id not in new_line_ids:
                request.env['sale.order.line'].browse(line_id).unlink()

        # Create or update lines
        for line in data.get('order_line', []):
            if line.get('id'):
                # Update existing line
                order_line = request.env['sale.order.line'].browse(line.get('id'))
                order_line.write({
                    'product_id': line.get('product_id'),
                    'product_uom_qty': line.get('quantity'),
                    'price_unit': line.get('price_unit'),
                })
            else:
                # Create new line
                request.env['sale.order.line'].create({
                    'order_id': quotation.id,
                    'product_id': line.get('product_id'),
                    'product_uom_qty': line.get('quantity'),
                    'price_unit': line.get('price_unit'),
                })

        return {
            'id': quotation.id,
            'partner_id': quotation.partner_id.id,
            'user_id': quotation.user_id.id,
            'payment_term_id': quotation.payment_term_id.id,
            'order_line': [
                {
                    'id': line.id,
                    'product_id': line.product_id.id,
                    'product_name': line.product_id.name,
                    'quantity': line.product_uom_qty,
                    'price_unit': line.price_unit,
                }
                for line in quotation.order_line
            ]
        }

    @http.route('/sale/quotations/<int:quotation_id>/delete', type='jsonrpc', auth='user', methods=['POST'])
    def delete_quotation(self, quotation_id, **kwargs):
        quotation = request.env['sale.order'].browse(quotation_id)
        quotation.unlink()
        return True
