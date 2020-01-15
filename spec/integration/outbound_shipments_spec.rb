require 'swagger_helper'

describe 'Work Order Api' do

  path '/api/v2/outbound_shipments/list_work_order' do
    get 'List work order' do
      tags 'Work Order Api Tag'
      consumes 'application/json', 'application/xml'
      parameter name: :filters_hash, in: :query, required: true, type: :string, description: "{\"filters\":[{\"field\": \"keyword\",\"operator\": \"like\",\"value\": \"4w\"}] }"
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
      tags 'Work Order Api Tag'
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
      tags 'Work Order Api Tag'
      consumes 'application/json', 'application/xml'
      parameter name: :iDisplayStart, in: :query, type: :string, required: true
      parameter name: :iDisplayLength, in: :query, type: :string, required: true
      parameter name: :filters_hash, in: :query, required: true, type: :string, description: "{\"filters\":[{\"field\": \"keyword\",\"operator\": \"like\",\"value\": \"4w\"}] }"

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
      tags 'Work Order Api Tag'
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
      tags 'Work Order Api Tag'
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
      tags 'Work Order Api Tag'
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
      tags 'Work Order Api Tag'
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
      tags 'Work Order Api Tag'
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

  # path '/api/v2/outbound_shipments/users' do
  #   get "Get All users which have outbound shipments." do
  #     tags 'Work Order Api Tag'
  #     consumes 'application/json', 'application/xml'

  #     response '200', "Successfully got all users." do
  #       schema '$ref' => '#/additionalProperties/fba_removal_shipments'
  #       run_test!
  #     end

  #     response '401', 'Permission Denied' do
  #       schema '$ref' => '#/definitions/ErrorModel'
  #       run_test!
  #     end
  #   end
  # end

end
