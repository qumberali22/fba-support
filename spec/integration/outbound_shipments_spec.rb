require 'swagger_helper'

describe 'Outbound Shipments Api' do

  path '/api/v2/outbound_shipments/list_pending' do
    get 'List pending' do
      tags 'Outbound Shipments Api Tag'
      consumes 'application/json', 'application/xml'
      parameter name: :upc, in: :query, type: :string, required: false
      parameter name: :title, in: :query, type: :string, required: false
      parameter name: :user_id, in: :query, type: :string, required: false
      parameter name: :iDisplayStart, in: :query, type: :string, required: false
      parameter name: :iDisplayLength, in: :query, type: :string, required: false

      response '200', 'Pending fetched successfully.' do
        schema '$ref' => '#/additionalProperties/fba_removal_shipments'
        run_test!
      end

      response '401', 'Permission Denied' do
        schema '$ref' => '#/definitions/ErrorModel'
        run_test!
      end
    end
  end

  path '/api/v2/outbound_shipments/{id}/send_bagger' do
    post 'Send bagger' do
      tags 'Outbound Shipments Api Tag'
      consumes 'application/json', 'application/xml'
      parameter name: :id, in: :path, type: :string, required: true

      response '200', 'Sent successfully.' do
        schema '$ref' => '#/additionalProperties/fba_removal_shipments'
        run_test!
      end

      response '401', 'Permission Denied' do
        schema '$ref' => '#/definitions/ErrorModel'
        run_test!
      end
    end
  end

  path '/api/v2/outbound_shipments/list_bagger' do
    get 'List bagger' do
      tags 'Outbound Shipments Api Tag'
      consumes 'application/json', 'application/xml'
      parameter name: :iDisplayStart, in: :query, type: :string, required: true
      parameter name: :iDisplayLength, in: :query, type: :string, required: true
      parameter name: :sSearch, in: :query, type: :string, required: false

      response '200', 'Bagger fetched successfully.' do
        schema '$ref' => '#/additionalProperties/fba_removal_shipments'
        run_test!
      end

      response '401', 'Permission Denied' do
        schema '$ref' => '#/definitions/ErrorModel'
        run_test!
      end
    end
  end

  path '/api/v2/outbound_shipments/{id}/get_bagger' do
    get 'Get bagger' do
      tags 'Outbound Shipments Api Tag'
      consumes 'application/json', 'application/xml'
      parameter name: :id, in: :path, type: :string, required: true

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

  path '/api/v2/outbound_shipments/{id}/get_ship_plan_from_stage' do
    get 'Get ship plan from stage' do
      tags 'Outbound Shipments Api Tag'
      consumes 'application/json', 'application/xml'
      parameter name: :id, in: :path, type: :string, required: true
      parameter name: :qty, in: :query, type: :string, required: true

      response '200', 'Ship plan from storage fetched successfully.' do
        schema '$ref' => '#/additionalProperties/fba_removal_shipments'
        run_test!
      end

      response '401', 'Permission Denied' do
        schema '$ref' => '#/definitions/ErrorModel'
        run_test!
      end
    end
  end

  path '/api/v2/outbound_shipments/{id}/get_previous_address' do
    get 'get previous address' do
      tags 'Outbound Shipments Api Tag'
      consumes 'application/json', 'application/xml'
      parameter name: :id, in: :path, type: :string, required: true

      response '200', 'Address fetched successfully.' do
        schema '$ref' => '#/additionalProperties/fba_removal_shipments'
        run_test!
      end

      response '401', 'Permission Denied' do
        schema '$ref' => '#/definitions/ErrorModel'
        run_test!
      end
    end
  end

  path '/api/v2/outbound_shipments/get_box_information' do
    get 'Get box information' do
      tags 'Outbound Shipments Api Tag'
      consumes 'application/json', 'application/xml'
      parameter name: :asin, in: :query, type: :string, required: true

      response '200', 'Box information fetched successfully.' do
        schema '$ref' => '#/additionalProperties/fba_removal_shipments'
        run_test!
      end

      response '401', 'Permission Denied' do
        schema '$ref' => '#/definitions/ErrorModel'
        run_test!
      end
    end
  end

  path '/api/v2/outbound_shipments/{id}/create_ship_plan' do
    post 'Create ship plan' do
      tags 'Outbound Shipments Api Tag'
      consumes 'application/json', 'application/xml'
      parameter name: :id, in: :path, type: :string, required: true
      parameter name: :qty, in: :body, required: true ,schema: {
        type: :string,
        properties: {
          qty: { type: :string }
        },
        required: [ 'qty']
      }

      response '200', 'Ship plan created successfully.' do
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
