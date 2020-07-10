require 'swagger_helper'

describe 'Storage Invoice Api' do

  path "/api/v2/locations/{id}/location_removal_request" do
    post "Request to un-assign location from user" do
      tags 'Location'
      consumes 'application/json', 'application/xml'
      parameter name: :id, in: :path, type: :integer
      response '200', "Request sent successfully to un-assign location." do
        schema '$ref' => '#/additionalProperties/locatios_unassign'
        run_test!
      end

      response '401', 'Permission Denied' do
        schema '$ref' => '#/definitions/ErrorModel'
        run_test!
      end
    end
  end

  path "/api/v2/locations/{id}/un_assing_location" do
    post "Un-assign location form user" do
      tags 'Location'
      consumes 'application/json', 'application/xml'
      parameter name: :id, in: :path, type: :integer
      response '200', "Location un-assigned successfully." do
        schema '$ref' => '#/additionalProperties/locatios_unassign'
        run_test!
      end

      response '401', 'Permission Denied' do
        schema '$ref' => '#/definitions/ErrorModel'
        run_test!
      end
    end
  end

  path "/api/v2/locations/{id}/add_items_to_storage" do
    post "Add items to storage" do
      tags 'Location'
      consumes 'application/json', 'application/xml'
      parameter name: :id, in: :path, type: :integer
      parameter name: :store_items, in: :body,
      schema: {
        '$ref' => '#/additionalProperties/store_items'
      }

      response '200', "Items added successfully." do
        schema '$ref' => '#/definitions/ErrorModel'
        run_test!
      end
      response '401', 'Permission Denied' do
        schema '$ref' => '#/definitions/ErrorModel'
        run_test!
      end
      response '422', 'Permission Denied' do
        schema '$ref' => '#/definitions/ErrorModel'
        run_test!
      end
    end
  end

end
