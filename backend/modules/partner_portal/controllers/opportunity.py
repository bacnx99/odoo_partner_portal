from odoo import http
from odoo.http import request
import json


class PartnerPortalOpportunityController(http.Controller):
    @http.route('/crm/opportunities', type='jsonrpc', auth='user', methods=['POST'])
    def get_opportunities(self, **kwargs):
        opportunities = request.env['crm.lead'].search([('type', '=', 'opportunity')])
        return opportunities.read(['id', 'name', 'partner_id', 'phone', 'email_from', 'probability', 'expected_revenue', 'user_id', 'description'])

    @http.route('/crm/opportunities/<int:opportunity_id>', type='jsonrpc', auth='user', methods=['POST'])
    def get_opportunity_detail(self, opportunity_id, **kwargs):
        opportunity = request.env['crm.lead'].browse(opportunity_id)
        return opportunity.read(['id', 'name', 'partner_id', 'phone', 'email_from', 'probability', 'expected_revenue', 'user_id', 'description'])[0]

    @http.route('/crm/opportunities/create', type='jsonrpc', auth='user', methods=['POST'])
    def create_opportunity(self, **kwargs):
        data = request.get_json_data()
        vals = {
            'name': data.get('name'),
            'partner_id': data.get('partner_id'),
            'email_from': data.get('email_from'),
            'phone': data.get('phone'),
            'probability': data.get('probability'),
            'expected_revenue': data.get('expected_revenue'),
            'user_id': data.get('user_id'),
            'description': data.get('description'),
        }
        opportunity = request.env['crm.lead'].create(vals)
        return opportunity.read(['id', 'name', 'partner_id', 'phone', 'email_from', 'probability', 'expected_revenue', 'user_id', 'description'])[0]

    @http.route('/crm/opportunities/<int:opportunity_id>/update', type='jsonrpc', auth='user', methods=['POST'])
    def update_opportunity(self, opportunity_id, **kwargs):
        opportunity = request.env['crm.lead'].browse(opportunity_id)
        data = request.get_json_data()
        vals = {
            'name': data.get('name'),
            'partner_id': data.get('partner_id'),
            'email_from': data.get('email_from'),
            'phone': data.get('phone'),
            'probability': data.get('probability'),
            'expected_revenue': data.get('expected_revenue'),
            'user_id': data.get('user_id'),
            'description': data.get('description'),
        }
        opportunity.write(vals)
        return opportunity.read(['id', 'name', 'partner_id', 'phone', 'email_from', 'probability', 'expected_revenue', 'user_id', 'description'])[0]

    @http.route('/crm/opportunities/<int:opportunity_id>/delete', type='jsonrpc', auth='user', methods=['POST'])
    def delete_opportunity(self, opportunity_id, **kwargs):
        opportunity = request.env['crm.lead'].browse(opportunity_id)
        opportunity.unlink()
        return True
