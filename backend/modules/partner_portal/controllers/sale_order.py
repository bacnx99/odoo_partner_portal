from odoo import http
from odoo.http import request
import json


class PartnerPortalSaleOrderController(http.Controller):
    @http.route('/sale/sales_orders', type='jsonrpc', auth='user', methods=['POST'])
    def get_sale_orders(self, **kwargs):
        sale_orders = request.env['sale.order'].search([('state', 'in', ['sale', 'done'])])
        return sale_orders.read(['id', 'name', 'partner_id', 'user_id', 'amount_total', 'date_order', 'state', 'payment_term_id'])
