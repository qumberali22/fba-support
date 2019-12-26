require 'swagger_helper'

describe 'Fba Removal Shipment Api' do

  path '/api/v2/fba_removal_shipments/by_tracking_id/:tracking_id' do
    get 'Fba Removal Shipments By Tracking Id' do
      tags 'Fba Removal Shipment'
      consumes 'application/json', 'application/xml'
      parameter name: :seller_id, in: :query, type: :string, required: true
      parameter name: :tracking_id, in: :path, type: :integer, description: "Tracking Id"

      response '200', 'Fba Removal Shipment are fetched successfully.' do
        schema '$ref' => '#/additionalProperties/fba_removal_shipments'
        run_test!
      end

      response '401', 'Permission Denied' do
        schema '$ref' => '#/definitions/ErrorModel'
        run_test!
      end
    end
  end
end
