class AddAttachmentToInboundShipments < ActiveRecord::Migration[5.0]
  def change
    add_column :inbound_shipments, :attachment, :string
  end
end
