# == Schema Information
#
# Table name: seller_skus
#
#  id                                       :bigint           not null, primary key
#  sku                                      :string(255)
#  price                                    :decimal(64, 2)   default(0.0)
#  fnsku                                    :string(255)
#  inbound_destination                      :string(255)
#  prepinstruction                          :string(255)
#  age                                      :string(255)
#  age_0_90                                 :integer          default(0)
#  age_91_180                               :integer          default(0)
#  age_181_270                              :integer          default(0)
#  age_271_360                              :integer          default(0)
#  age_365_plus                             :integer          default(0)
#  snl                                      :boolean          default(FALSE)
#  last1daysales                            :integer          default(0)
#  last7daysales                            :integer          default(0)
#  last30daysales                           :integer          default(0)
#  last60daysales                           :integer          default(0)
#  last90daysales                           :integer          default(0)
#  last360daysales                          :integer          default(0)
#  item_quantity                            :integer          default(0)
#  inbound_quantity                         :integer          default(0)
#  reserved_quantity                        :integer          default(0)
#  reserved_fc_processing                   :integer          default(0)
#  reserved_fc_transfers                    :integer          default(0)
#  reserved_customerorders                  :integer          default(0)
#  instock_date                             :date
#  outstock_date                            :date
#  days_instock                             :integer
#  vendorasin_id                            :bigint
#  user_id                                  :integer
#  created_at                               :datetime         not null
#  updated_at                               :datetime         not null
#  item_name                                :text(65535)
#  item_description                         :text(65535)
#  open_date                                :date
#  image_url                                :string(255)
#  product_id_type                          :string(255)
#  item_note                                :text(65535)
#  item_condition                           :string(255)
#  fulfillment_channel                      :string(255)
#  listing_id                               :string(255)
#  is_invalid                               :boolean          default(FALSE), not null
#  bagger_number                            :integer          default(0)
#  sku_status                               :string(255)      default("")
#  expected_fullfillment_fee                :float(24)        default(0.0)
#  expected_order_handling_fee              :float(24)        default(0.0)
#  expected_pick_pack_fee                   :float(24)        default(0.0)
#  expected_referral_fee                    :float(24)        default(0.0)
#  expected_weight_handling_fee             :float(24)        default(0.0)
#  my_price                                 :float(24)        default(0.0)
#  status                                   :string(255)
#  total_fba_fee                            :float(24)        default(0.0)
#  cost                                     :float(24)        default(0.0)
#  profit                                   :float(24)        default(0.0)
#  margin                                   :float(24)        default(0.0)
#  min_price                                :float(24)        default(0.0)
#  max_price                                :float(24)        default(0.0)
#  vendor_id                                :integer
#  unsellable_quantity                      :integer          default(0)
#  sales_velocity_for_1_days                :float(24)        default(0.0)
#  sales_velocity_for_7_days                :float(24)        default(0.0)
#  sales_velocity_for_30_days               :float(24)        default(0.0)
#  sales_velocity_for_60_days               :float(24)        default(0.0)
#  sales_velocity_for_90_days               :float(24)        default(0.0)
#  sales_velocity_for_360_days              :float(24)        default(0.0)
#  re_order_amount_for_1_days               :integer          default(0)
#  re_order_amount_for_7_days               :integer          default(0)
#  re_order_amount_for_30_days              :integer          default(0)
#  re_order_amount_for_60_days              :integer          default(0)
#  re_order_amount_for_90_days              :integer          default(0)
#  re_order_amount_for_360_days             :integer          default(0)
#  item_available_in_inventory_for_1_days   :integer          default(0)
#  item_available_in_inventory_for_7_days   :integer          default(0)
#  item_available_in_inventory_for_30_days  :integer          default(0)
#  item_available_in_inventory_for_60_days  :integer          default(0)
#  item_available_in_inventory_for_90_days  :integer          default(0)
#  item_available_in_inventory_for_360_days :integer          default(0)
#  stock_days_remaining_for_1_days          :integer          default(0)
#  stock_days_remaining_for_7_days          :integer          default(0)
#  stock_days_remaining_for_30_days         :integer          default(0)
#  stock_days_remaining_for_60_days         :integer          default(0)
#  stock_days_remaining_for_90_days         :integer          default(0)
#  stock_days_remaining_for_360_days        :integer          default(0)
#  excess_units_for_1_days                  :integer          default(0)
#  excess_units_for_7_days                  :integer          default(0)
#  excess_units_for_30_days                 :integer          default(0)
#  excess_units_for_60_days                 :integer          default(0)
#  excess_units_for_90_days                 :integer          default(0)
#  excess_units_for_360_days                :integer          default(0)
#  final_fullfillable_quantity              :integer          default(0)
#  pack_count                               :integer          default(1)
#  skip_from_calculation                    :boolean          default(FALSE)
#  stranded                                 :boolean          default(FALSE)
#  ship_fee                                 :float(24)        default(0.0)
#  quanity_to_be_expired_in_month           :integer
#  stranded_reason                          :string(255)
#  last_refresh_date_for_status             :datetime
#  researching_quantity                     :integer          default(0)
#  prep_fee                                 :float(24)
#  marketplace_id                           :string(255)
#  restock_status                           :boolean
#  inbound_receiving_quantity               :integer
#  inbound_shipped_quantity                 :integer
#  inbound_working_quantity                 :integer
#  total_quantity                           :integer
#
# Indexes
#
#  index_seller_skus_on_cost             (cost)
#  index_seller_skus_on_margin           (margin)
#  index_seller_skus_on_profit           (profit)
#  index_seller_skus_on_sku              (sku)
#  index_seller_skus_on_status           (status)
#  index_seller_skus_on_user_id          (user_id)
#  index_seller_skus_on_user_id_and_sku  (user_id,sku) UNIQUE
#  index_seller_skus_on_vendorasin_id    (vendorasin_id)
#

require 'test_helper'

class SellerSkusControllerTest < ActionDispatch::IntegrationTest
  setup do
    @seller_sku = seller_skus(:one)
  end

  test "should get index" do
    get seller_skus_url
    assert_response :success
  end

  test "should get new" do
    get new_seller_sku_url
    assert_response :success
  end

  test "should create seller_sku" do
    assert_difference('SellerSku.count') do
      post seller_skus_url, params: { seller_sku: {  } }
    end

    assert_redirected_to seller_sku_url(SellerSku.last)
  end

  test "should show seller_sku" do
    get seller_sku_url(@seller_sku)
    assert_response :success
  end

  test "should get edit" do
    get edit_seller_sku_url(@seller_sku)
    assert_response :success
  end

  test "should update seller_sku" do
    patch seller_sku_url(@seller_sku), params: { seller_sku: {  } }
    assert_redirected_to seller_sku_url(@seller_sku)
  end

  test "should destroy seller_sku" do
    assert_difference('SellerSku.count', -1) do
      delete seller_sku_url(@seller_sku)
    end

    assert_redirected_to seller_skus_url
  end
end
