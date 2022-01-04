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
    self.update_attributes!(used_standard_storage: standard_storage, used_oversize_storage: oversize_storage)
  end
end
