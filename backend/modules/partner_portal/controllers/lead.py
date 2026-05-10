from odoo import http
from odoo.http import request
import json


class PartnerPortalLeadController(http.Controller):
    @http.route('/crm/leads', type='jsonrpc', auth='user', methods=['POST'])
    def get_leads(self, **kwargs):
        leads = request.env['crm.lead'].search([('type', '=', 'lead')])
        return leads.read(['id', 'name', 'partner_id', 'phone', 'email_from', 'probability', 'expected_revenue', 'user_id', 'description'])

    @http.route('/crm/leads/<int:lead_id>', type='jsonrpc', auth='user', methods=['POST'])
    def get_lead_detail(self, lead_id, **kwargs):
        lead = request.env['crm.lead'].browse(lead_id)
        return lead.read(['id', 'name', 'partner_id', 'phone', 'email_from', 'probability', 'expected_revenue', 'user_id', 'description'])[0]

    @http.route('/crm/leads/create', type='jsonrpc', auth='user', methods=['POST'])
    def create_lead(self, **kwargs):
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
        lead = request.env['crm.lead'].create(vals)
        return lead.read(['id', 'name', 'partner_id', 'phone', 'email_from', 'probability', 'expected_revenue', 'user_id', 'description'])[0]

    @http.route('/crm/leads/<int:lead_id>/update', type='jsonrpc', auth='user', methods=['POST'])
    def update_lead(self, lead_id, **kwargs):
        lead = request.env['crm.lead'].browse(lead_id)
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
        lead.write(vals)
        return lead.read(['id', 'name', 'partner_id', 'phone', 'email_from', 'probability', 'expected_revenue', 'user_id', 'description'])[0]

    @http.route('/crm/leads/<int:lead_id>/delete', type='jsonrpc', auth='user', methods=['POST'])
    def delete_lead(self, lead_id, **kwargs):
        lead = request.env['crm.lead'].browse(lead_id)
        lead.unlink()
        return True
