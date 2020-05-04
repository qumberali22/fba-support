require 'rails_helper'

RSpec.configure do |config|
  # Specify a root folder where Swagger JSON files are generated
  # NOTE: If you're using the rswag-api to serve API descriptions, you'll need
  # to ensure that it's configured to serve Swagger from the same folder
  config.swagger_root = Rails.root.join('swagger').to_s

  # Define one or more Swagger documents and provide global metadata for each one
  # When you run the 'rswag:specs:swaggerize' rake task, the complete Swagger will
  # be generated at the provided relative path under swagger_root
  # By default, the operations defined in spec files are added to the first
  # document below. You can override this behavior by adding a swagger_doc tag to the
  # the root example_group in your specs, e.g. describe '...', swagger_doc: 'v2/swagger.json'
  config.swagger_docs = {
    'v1/swagger.yaml' => {
      swagger: "2.0",
      info: {
        title: 'API V1',
        version: 'v1'
      },
      additionalProperties: {
        fba_removal_shipments: {
          type: :array,
          items: {
            type: :object,
            properties: {
              id: {type: :string},
              request_date: {type: :string},
              order_id: {type: :string},
              shipment_date: {type: :string},
              disposition: {type: :string},
              shipped_quantity: {type: :integer},
              carrier: {type: :string},
              tracking_number: {type: :string},
              seller_sku_id: {type: :integer},
              user_id: {type: :integer},
              created_at: {type: :string},
              updated_at: {type: :string},
              fba_removal_order: { '$ref' => '#/additionalProperties/fba_removal_order' },
              rs_images: { '$ref' => '#/additionalProperties/rs_images' }
            }
          }
        },
        fba_removal_order: {
          type: :object,
          properties: {
            id: {type: :integer},
            request_date: {type: :string},
            order_id: {type: :string},
            order_type: {type: :string},
            order_status: {type: :string},
            last_updated_date: {type: :string},
            sku: {type: :string},
            fnsku: {type: :string},
            disposition: {type: :string},
            requested_quantity: {type: :string},
            cancelled_quantity: {type: :string},
            disposed_quantity: {type: :string},
            shipped_quantity: {type: :string},
            in_process_quantity: {type: :string},
            removal_fee: {type: :string},
            currency: {type: :string}
          }
        },
        rs_images: {
          type: :array,
          items: {
            type: :object,
            properties: {
              id: {type: :integer},
              name: {type: :string},
              url: {type: :string},
              fba_removal_shipment_id: {type: :string},
              created_at: {type: :string},
              updated_at: {type: :string}
            }
          }
        },
        locatios_unassign: {
          type: :object,
          properties:{

          }
        },
        store_items: {
          type: :object,
          properties: {
            vendor_id: {type: :integer},
            location_items: {
              type: :array,
              items: {
                type: :object,
                properties: {
                  storeditem_id: {type: :integer},
                  item_status: {type: :string},
                  sellable_quantity: {type: :integer},
                  unsellable_quantity: {type: :integer},
                  item_ref: {type: :string}
                }
              }
            }
          }
        }
      },
      definitions: {
        ErrorModel: {
          type: :object,
          properties: {
            success: {
              type: :boolean
            },
            message: {
              type: :string
            }
          }
        }
      }
    }
  }
end
