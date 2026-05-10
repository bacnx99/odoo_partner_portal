from odoo import http
from odoo.http import request
import json


class PartnerPortalInvoiceController(http.Controller):
    @http.route('/account/invoices', type='jsonrpc', auth='user', methods=['POST'])
    def get_invoices(self, **kwargs):
        invoices = request.env['account.move'].search([('move_type', '=', 'out_invoice'), ('company_id', '=', request.env.company.id)])
        return invoices.read(['id', 'name', 'partner_id', 'user_id', 'invoice_date', 'invoice_date_due', 'amount_total', 'payment_state'])

    @http.route('/account/invoices/<int:invoice_id>', type='jsonrpc', auth='user', methods=['POST'])
    def get_invoice_detail(self, invoice_id, **kwargs):
        invoice = request.env['account.move'].browse(invoice_id)
        return {
            'id': invoice.id,
            'partner_id': invoice.partner_id.id,
            'user_id': invoice.user_id.id,
            'invoice_date': invoice.invoice_date,
            'invoice_date_due': invoice.invoice_date_due,
            'amount_total': invoice.amount_total,
            'payment_state': invoice.payment_state,
            'invoice_line_ids': [
                {
                    'id': line.id,
                    'product_id': line.product_id.id,
                    'product_name': line.product_id.name,
                    'quantity': line.quantity,
                    'price_unit': line.price_unit,
                }
                for line in invoice.invoice_line_ids
            ]
        }

    @http.route('/account/invoices/create', type='jsonrpc', auth='user', methods=['POST'])
    def create_invoice(self, **kwargs):
        data = request.get_json_data()
        vals = {
            'partner_id': data.get('partner_id'),
            'user_id': data.get('user_id'),
            'invoice_date': data.get('invoice_date'),
            'invoice_date_due': data.get('invoice_date_due'),
            'move_type': 'out_invoice',
            'invoice_line_ids': [
                (0, 0, {
                    'product_id': line.get('product_id'),
                    'quantity': line.get('quantity'),
                    'price_unit': line.get('price_unit'),
                })
                for line in data.get('invoice_line_ids', [])
            ]
        }
        invoice = request.env['account.move'].create(vals)
        return {
            'id': invoice.id,
            'partner_id': invoice.partner_id.id,
            'user_id': invoice.user_id.id,
            'invoice_date': invoice.invoice_date,
            'invoice_date_due': invoice.invoice_date_due,
            'amount_total': invoice.amount_total,
            'payment_state': invoice.payment_state,
            'invoice_line_ids': [
                {
                    'id': line.id,
                    'product_id': line.product_id.id,
                    'product_name': line.product_id.name,
                    'quantity': line.quantity,
                    'price_unit': line.price_unit,
                }
                for line in invoice.invoice_line_ids
            ]
        }

    @http.route('/account/invoices/<int:invoice_id>/update', type='jsonrpc', auth='user', methods=['POST'])
    def update_invoice(self, invoice_id, **kwargs):
        invoice = request.env['account.move'].browse(invoice_id)
        data = request.get_json_data()
        vals = {
            'partner_id': data.get('partner_id'),
            'user_id': data.get('user_id'),
            'invoice_date': data.get('invoice_date'),
            'invoice_date_due': data.get('invoice_date_due'),
        }
        invoice.write(vals)

        # Update invoice lines
        existing_line_ids = invoice.invoice_line_ids.mapped('id')
        new_line_ids = [line.get('id') for line in data.get('invoice_line_ids', []) if line.get('id')]

        # Delete removed lines
        for line_id in existing_line_ids:
            if line_id not in new_line_ids:
                request.env['account.move.line'].browse(line_id).unlink()

        # Create or update lines
        for line in data.get('invoice_line_ids', []):
            if line.get('id'):
                # Update existing line
                invoice_line = request.env['account.move.line'].browse(line.get('id'))
                invoice_line.write({
                    'product_id': line.get('product_id'),
                    'quantity': line.get('quantity'),
                    'price_unit': line.get('price_unit'),
                })
            else:
                # Create new line
                request.env['account.move.line'].create({
                    'move_id': invoice.id,
                    'product_id': line.get('product_id'),
                    'quantity': line.get('quantity'),
                    'price_unit': line.get('price_unit'),
                })

        return {
            'id': invoice.id,
            'partner_id': invoice.partner_id.id,
            'user_id': invoice.user_id.id,
            'invoice_date': invoice.invoice_date,
            'invoice_date_due': invoice.invoice_date_due,
            'amount_total': invoice.amount_total,
            'payment_state': invoice.payment_state,
            'invoice_line_ids': [
                {
                    'id': line.id,
                    'product_id': line.product_id.id,
                    'product_name': line.product_id.name,
                    'quantity': line.quantity,
                    'price_unit': line.price_unit,
                }
                for line in invoice.invoice_line_ids
            ]
        }

    @http.route('/account/invoices/<int:invoice_id>/delete', type='jsonrpc', auth='user', methods=['POST'])
    def delete_invoice(self, invoice_id, **kwargs):
        invoice = request.env['account.move'].browse(invoice_id)
        invoice.unlink()
        return True
    