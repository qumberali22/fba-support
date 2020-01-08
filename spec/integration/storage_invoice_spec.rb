require 'swagger_helper'

describe 'Storage Invoice Api' do

  path '/api/v2/storage_invoices' do
    get 'All Storage Invoices' do
      tags 'Storage Invoice'
      consumes 'application/json', 'application/xml'
      parameter name: :page, in: :query, required: true, type: :string
      parameter name: :per_page, in: :query, required: true, type: :string
      parameter name: :filters_hash, in: :query, required: true, type: :string, description: "{\"filters\":[{\"field\": \"keyword\",\"operator\": \"like\",\"value\": \"4w\"}] }"

      response '200', 'Storage Invoices fetched successfully.' do
        schema '$ref' => '#/additionalProperties/fba_removal_shipments'
        run_test!
      end

      response '401', 'Permission Denied' do
        schema '$ref' => '#/definitions/ErrorModel'
        run_test!
      end
    end
  end

  path "/api/v2/storage_invoices/{id}/approve" do
    post "Approve storage invoice" do
      tags 'Storage Invoice'
      consumes 'application/json', 'application/xml'
      parameter name: :id, in: :path, type: :integer
      parameter name: :approval_date, in: :body, required: true ,schema: {
        type: :string,
        properties: {
          approval_date: { type: :string }
        },
        required: [ 'approval_date']
      }
      response '200', "Current user's Storage Invoices approved successfully." do
        schema '$ref' => '#/additionalProperties/fba_removal_shipments'
        run_test!
      end

      response '401', 'Permission Denied' do
        schema '$ref' => '#/definitions/ErrorModel'
        run_test!
      end
    end
  end

  path "/api/v2/storage_invoices/{id}/paid" do
    post "Pay storage invoice" do
      tags 'Storage Invoice'
      consumes 'application/json', 'application/xml'
      parameter name: :id, in: :path, type: :integer
      parameter name: :paid_date, in: :body, required: true ,schema: {
        type: :string,
        properties: {
          paid_date: { type: :string }
        },
        required: [ 'paid_date']
      }
      response '200', "Current user's Storage Invoices paid successfully." do
        schema '$ref' => '#/additionalProperties/fba_removal_shipments'
        run_test!
      end

      response '401', 'Permission Denied' do
        schema '$ref' => '#/definitions/ErrorModel'
        run_test!
      end
    end
  end

  path '/api/v2/storage_invoices/user_invoices' do
    get "Current user's Storage Invoices" do
      tags 'Storage Invoice'
      consumes 'application/json', 'application/xml'
      parameter name: :page, in: :query, required: true, type: :string
      parameter name: :per_page, in: :query, required: true, type: :string
      parameter name: :filters_hash, in: :query, required: true, type: :string, description: "{\"filters\":[{\"field\": \"keyword\",\"operator\": \"like\",\"value\": \"4w\"}] }"

      response '200', "Current user's Storage Invoices fetched successfully." do
        schema '$ref' => '#/additionalProperties/fba_removal_shipments'
        run_test!
      end

      response '401', 'Permission Denied' do
        schema '$ref' => '#/definitions/ErrorModel'
        run_test!
      end
    end
  end

  path '/api/v2/storage_invoices/users' do
    get "Get All users which have storage invoice." do
      tags 'Storage Invoice'
      consumes 'application/json', 'application/xml'

      response '200', "Successfully got all users." do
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
