# == Schema Information
#
# Table name: users
#
#  id                                    :integer          not null, primary key
#  email                                 :string(255)      default(""), not null
#  encrypted_password                    :string(255)      default(""), not null
#  reset_password_token                  :string(255)
#  reset_password_sent_at                :datetime
#  remember_created_at                   :datetime
#  sign_in_count                         :integer          default(0), not null
#  current_sign_in_at                    :datetime
#  last_sign_in_at                       :datetime
#  current_sign_in_ip                    :string(255)
#  last_sign_in_ip                       :string(255)
#  created_at                            :datetime         not null
#  updated_at                            :datetime         not null
#  active                                :boolean          default(TRUE)
#  role_id                               :integer
#  company_id                            :integer
#  subscription_id                       :string(255)
#  mws_access_key_id                     :string(255)
#  mws_access_acces_key                  :string(255)
#  seller_id                             :string(255)
#  mws_access_token                      :string(255)
#  aws_api_key                           :string(255)
#  aws_api_secret_key                    :string(255)
#  aws_associate_tag                     :string(255)
#  mws_key_valid                         :boolean          default(FALSE)
#  mws_market_place_id                   :string(255)      default("ATVPDKIKX0DER")
#  first_name                            :string(255)      default(""), not null
#  last_name                             :string(255)      default(""), not null
#  sku_prefix                            :string(255)      default(""), not null
#  warehouse_name                        :string(255)
#  warehouse_address_line1               :string(255)
#  warehouse_address_line2               :string(255)
#  warehouse_city                        :string(255)
#  warehouse_state_or_province_code      :string(255)
#  warehouse_postal_code                 :string(255)
#  warehouse_country_code                :string(255)
#  skynet_key                            :string(255)      default("")
#  skynet_api_enabled                    :boolean          default(FALSE)
#  skynet_api_user_id                    :string(255)
#  financial_data_access                 :boolean          default(TRUE)
#  competitive_pricing_access            :boolean          default(TRUE)
#  matching_product_access               :boolean          default(TRUE)
#  lowest_offer_listing_access           :boolean          default(TRUE)
#  warehouse_charges                     :float(24)        default(2.0)
#  sold_as_set_charges                   :float(24)        default(0.18)
#  mix_2d_labels_charges                 :float(24)        default(0.22)
#  pallete_charges                       :float(24)        default(15.0)
#  pallete_label_charges                 :float(24)        default(0.18)
#  stripe_id                             :string(255)
#  repricing_file_path                   :string(255)
#  affiliate_manager_id                  :integer
#  is_affiliate_manager                  :boolean          default(FALSE)
#  stripe_subscription_id                :string(255)
#  valid_subscription                    :boolean          default(TRUE)
#  bqool_file_path                       :string(255)
#  coupon_code                           :string(255)
#  warehouse_manager_id                  :integer
#  warehouse_id                          :integer
#  additional_cost                       :float(24)        default(0.0)
#  distro_stripe_id                      :string(255)
#  credit_amount                         :float(24)
#  allow_editing_of_costs                :boolean          default(TRUE)
#  lms_student_id                        :integer
#  is_walmart_plus_account               :boolean          default(FALSE)
#  qb_customer_id                        :string(255)
#  default_qb_source_id                  :string(255)
#  distro_qb_customer_id                 :string(255)
#  distro_default_qb_card_id             :string(255)
#  default_qb_source_type                :string(255)
#  trial_start_at                        :datetime
#  trial_subscription_id                 :integer
#  users_data                            :text(65535)
#  walmart_consumer_key                  :string(255)
#  walmart_secret_key                    :string(255)
#  with_new_qb_account                   :boolean          default(FALSE)
#  referral_code                         :string(255)
#  referral_id                           :integer
#  profit_percentage                     :integer          default(30)
#  informed_marketplace_id               :string(255)
#  informed_api_key_flag                 :boolean          default(FALSE)
#  walmart_key_valid                     :boolean          default(FALSE)
#  auto_ordering_auth_token              :string(255)
#  unverified_order_items_count          :integer          default(0)
#  due_today_items                       :integer          default(0)
#  fullfilled_order_items                :integer          default(0)
#  issues_order_items                    :integer          default(0)
#  informed_marketplace_key              :string(255)
#  refresh_token                         :text(65535)
#  columns_not_required_for_amazon_file  :text(65535)
#  columns_not_required_for_walmart_file :text(65535)
#  pdf_image_url                         :text(65535)
#  return_order_items                    :integer          default(0)
#  labels_generated_count                :integer
#  two_step_shipping_status              :boolean
#
# Indexes
#
#  index_users_on_affiliate_manager_id  (affiliate_manager_id)
#  index_users_on_company_id            (company_id)
#  index_users_on_email                 (email) UNIQUE
#  index_users_on_referral_id           (referral_id)
#  index_users_on_reset_password_token  (reset_password_token) UNIQUE
#  index_users_on_role_id               (role_id)
#

require 'test_helper'

class UsersControllerTest < ActionDispatch::IntegrationTest
  # test "the truth" do
  #   assert true
  # end
end
