# == Schema Information
#
# Table name: drop_ship_mappings
#
#  id                   :integer          not null, primary key
#  site_name            :string(255)
#  site_identifier      :text(65535)
#  amazon_identifier    :string(255)
#  last_updated_at      :datetime
#  old_price            :float(24)
#  old_quantity         :integer
#  current_price        :float(24)
#  current_quantity     :integer
#  user_id              :integer
#  created_at           :datetime         not null
#  updated_at           :datetime         not null
#  website_fetched_at   :datetime
#  updated_on_amazon_at :datetime
#  process_status       :string(255)
#  error_message        :text(65535)
#  bundle_quantity      :integer
#  is_two_step_shipping :boolean          default(FALSE)
#
# Indexes
#
#  index_drop_ship_mappings_on_user_id  (user_id)
#  user_drop_ship_map                   (user_id,site_name,site_identifier,amazon_identifier) UNIQUE
#

class DropShipMapping < ApplicationRecord
  belongs_to :user

  def as_json(options = {})
    return super.except('created_at', 'updated_at') if options[:nothing].presence

    if options[:email]
      seller_sku = user.seller_skus.find_by(sku: "amazon_identifier")
      {
        is_two_step_shipping: is_two_step_shipping,
        sku: amazon_identifier,
        image_url: seller_sku&.images_url || seller_sku&.vendorasin&.small_image || seller_sku&.vendorasin&.medium_image
      }
    else
      super.except('created_at', 'updated_at').tap do |hash|
        hash[:user] = user
      end
    end
  end
end
