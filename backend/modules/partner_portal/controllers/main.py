from odoo import http
from odoo.http import request
import json


class PartnerPortalController(http.Controller):
    @http.route('/users', type='jsonrpc', auth='user', methods=['POST'])
    def get_users(self, **kwargs):
        users = request.env['res.users'].search([])
        return users.read(['id', 'name'])

    @http.route('/partners', type='jsonrpc', auth='user', methods=['POST'])
    def get_partners(self, **kwargs):
        partners = request.env['res.partner'].search([])
        return partners.read(['id', 'display_name'])

    @http.route('/products', type='jsonrpc', auth='user', methods=['POST'])
    def get_products(self, **kwargs):
        products = request.env['product.product'].search([])
        return products.read(['id', 'name', 'list_price'])

    @http.route('/payment_terms', type='jsonrpc', auth='user', methods=['POST'])
    def get_payment_terms(self, **kwargs):
        payment_terms = request.env['account.payment.term'].search([])
        return payment_terms.read(['id', 'name'])
