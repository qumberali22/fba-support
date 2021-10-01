class AddInboundShipmentReferenceIntoPackage < ActiveRecord::Migration[5.0]
  def up
    add_reference :packages, :s_box, index: true
  end

  def down
    remove_reference :packages, :s_box, index: true
  end
end
