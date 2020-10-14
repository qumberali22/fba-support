class AddAmazonReferenceIdToTransportContents < ActiveRecord::Migration[5.0]
  def change
    add_column :transport_contents, :amazon_reference_id, :string
  end
end
