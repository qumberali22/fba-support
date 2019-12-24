require 'swagger_helper'

describe 'Stored Items Api' do

  path '/api/v2/stored_items' do
    get 'Get Stored Items for current user' do
      tags 'Stored Items'
      produces 'application/json', 'application/xml'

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
