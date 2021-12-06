#     integer  "total_standard_storage"
#     integer  "total_oversize_storage"
#     integer  "total_clothing_storage"
#     integer  "total_footwear_storage"
#     integer  "used_standard_storage"
#     integer  "used_oversize_storage"
#     integer  "used_clothing_storage"
#     integer  "used_footwear_storage"
#     integer  "user_id"
#     datetime "created_at",             null: false
#     datetime "updated_at",             null: false
#     datetime "last_updated_at",             null: false
#
#
#
#     index ["user_id"], name: "index_own_informations_on_user_id", using: :btree
class OwnInformation < ApplicationRecord
  after_create :calculate_used_storage
  belongs_to :user

  def calculate_used_storage
    oversize_storage = 0
    standard_storage = 0
    user.seller_skus.joins(:vendorasin).where.not(vendorasins: {size_tier: nil}).select("*, sum(inbound_quantity + reserved_quantity + unsellable_quantity + final_fullfillable_quantity) as 'total_quantity'").group(:size_tier).each do |seller_sku|
      next if seller_sku.vendorasin.size_tier.nil?
      if seller_sku.vendorasin.size_tier.downcase.include?('oversize')
        oversize_storage = oversize_storage + seller_sku['total_quantity']
      elsif seller_sku.vendorasin.size_tier.downcase.include?('standard')
        standard_storage = standard_storage + seller_sku['total_quantity']
      end
    end
    user.seller_skus.joins(:vendorasin).each do |seller_sku|
      next if seller_sku.vendorasin.size_tier.nil?

      seller_sku.pending_pos.each do |pending_po|
        quantity = 0
        if pending_po[:order_quantity] > pending_po[:received_quantity]
          quantity = pending_po[:order_quantity] - pending_po[:received_quantity]
        end
        pending_po.outbound_shipments.each do |outbound_shipment|
          if outbound_shipment[:inboound_shipment_item].nil?
            quantity += outbound_shipment.received_quantity
          else
            if ["DELETED", "WORKING", "CANCELLED"].include?(outbound_shipment.inbound_shipment_item.inbound_shipment[:shipment_status])
              quantity += outbound_shipment.received_quantity
            end
          end
        end
        if seller_sku.vendorasin.size_tier.downcase.include?('oversize')
          oversize_storage += quantity
        elsif seller_sku.vendorasin.size_tier.downcase.include?('standard')
          standard_storage += quantity
        end
      end 
    end
    self.update_attributes!(used_standard_storage: standard_storage, used_oversize_storage: oversize_storage)
  end
end
