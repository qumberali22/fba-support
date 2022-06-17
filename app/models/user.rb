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

class User < ApplicationRecord
  extend Devise::Models
  # Include default devise modules. Others available are:
  # :lockable, :timeoutable and :omniauthable
  include Devise::JWT::RevocationStrategies::JTIMatcher
  devise :database_authenticatable, :registerable, :confirmable,
         :recoverable, :rememberable, :trackable, :validatable,
         :jwt_authenticatable, jwt_revocation_strategy: self

  before_create :add_jti, :set_role

  belongs_to :role
  belongs_to :company
  belongs_to :subscription

  has_one :own_information
  has_many :report_sync_histories
  has_many :dashboards
  has_many :qb_subscriptions
  has_many :vendors, dependent: :destroy
  has_many :skynets, dependent: :destroy
  has_many :vendoritems, through: :vendors
  has_many  :work_orders, class_name: 'OutboundShipment', through: :vendoritems
  has_many  :seller_skus
  has_many  :pos, through: :vendors
  has_many  :pending_pos, through: :pending_po_indices
  has_many  :outbound_shipments, through: :pending_pos
  has_many  :pending_po_indices, through: :vendors
  has_many  :mws_orders
  has_many  :mws_report_requests
  has_many  :customer_invoices
  has_many  :inbound_shipplans
  has_many  :inbound_shipments
  has_many  :fba_removal_shipments
  has_many  :fba_fulfillment_removal_order_details
  has_many  :financial_events
  has_many  :financials_data
  has_many  :fulfilled_removal_orders
  has_many  :location_items
  has_many  :storeditems, class_name: 'Vendoritem', through: :location_items
  has_many  :locations
  has_many  :location_histories
  has_many  :inventory_supply_lists
  has_many  :shipment_locations
  has_many :miscellaneous_charges

  has_many :affiliates, class_name: "User", foreign_key: "affiliate_manager_id"
  has_many :referrals, class_name: "User", foreign_key: "referral_id"
  belongs_to :affiliate_manager, class_name: "User", optional: true

  has_many  :removal_invoices
  has_many  :storage_invoices
  has_many :subscription_invoices
  has_many :affiliate_invoices
  has_many :invoice_references
  has_many :shipment_invoices, through: :inbound_shipments
  has_one :warehouse
  belongs_to :works_for, class_name: "Warehouse", foreign_key: "warehouse_id"
  has_many :received_work_orders, class_name: "OutboundShipment", foreign_key: "receiver_id"

  has_many :workers, class_name: "User", foreign_key: "warehouse_manager_id"
  belongs_to :warehouse_manager, class_name: "User", optional: true

  has_many  :report_logs
  has_many  :drop_ship_mappings
  has_one   :po_stat
  has_many :pending_po_index_arriveds
  validates :first_name, presence: true, length: { maximum: 100 }
  validates :last_name, presence: true, length: { maximum: 100 }
  validates :email, presence: true, uniqueness: true
  validates :mws_access_token, uniqueness: true, allow_nil: true, allow_blank: true, unless: (:is_affiliate_manager? || Proc.new { |u| u.password_reset_token.present? })
  validates :walmart_consumer_key, uniqueness: true, allow_nil: true, allow_blank: true
  validates :walmart_secret_key,   uniqueness: true, allow_nil: true, allow_blank: true
  validate :password_complexity
  # validates :company_exists
  # validates_presence_of :company
  before_save :strip_whitespace, on: %i[create update]
  after_save :manage_referral_code

  attr_accessor :current_password, :mws_token_updated

  has_many :file_uploads
  has_many :generated_shipments, class_name: "InboundShipment", foreign_key: "generated_by_id"
  has_many :qb_accounts
  has_many :stores
  has_many :amz_marketplaces, through: :stores

  scope :affiliate_managers, -> { where(is_affiliate_manager: true) }
  scope :active_users, -> { where(active: true) }
  scope :in_active_users, -> { where(active: false) }
  scope :valid_users, -> { where(mws_key_valid: true, valid_subscription: true) }
  scope :invalid_users, -> { where('mws_key_valid = ? OR valid_subscription = ?', false, false) }
  scope :warehouse_workers, -> { where.not(warehouse_manager_id: nil) }
  scope :warehouse_managers, -> { where(id: warehouse_workers.pluck(:warehouse_manager_id)) }
  scope :walmart_users, -> {where.not(walmart_consumer_key: [nil,""], walmart_secret_key: [nil,""])}

  after_save :validate_mws_credentials
  # after_destroy :cancel_subscription

  before_update :manage_mws_credentials, if: %i[seller_id_changed? mws_access_token_changed?]
  before_update :manage_walmart_credentials, if: %i[walmart_consumer_key_changed? walmart_secret_key_changed?]
  before_update :manage_walmart_informed_service
  before_update :update_auto_ordering_auth_token
  before_update :manage_walmart_credentials_for_auto_ordering, if: %i[walmart_consumer_key_changed?
                                                                      walmart_secret_key_changed?]
  before_update :update_email_over_auto_ordering
  after_update :update_email_over_lister, if: :email_changed?

  def qb_credentials
    [qb_accounts.find_or_create_by(name: 'dd_llc'), "dd_llc"]
  end

  def distro
    qb_accounts.find_by(name: "distro")
  end

  def logistics
    qb_accounts.find_by(name: "logistics")
  end

  def dd_llc
    qb_accounts.find_by(name: "dd_llc")
  end

  def affiliate_qb
    qb_accounts.find_by(name: 'affiliates')
  end

  def ss_new_jersey_inc
    qb_accounts.find_by(name: "ss_new_jersey_inc")
  end

  def qb_subscription
    qb_subscriptions.find_by_status("active")
  end

  def cancelled_qb_subscription
    qb_subscriptions.find_by_status("cancelled")
  end

  def stand_by_qb_subscription
    qb_subscriptions.find_by_status('stand_by')
  end

  def strip_whitespace
    self.first_name = self.first_name.strip unless self.first_name.nil?
    self.last_name = self.last_name.strip unless self.last_name.nil?
    self.email = self.email.strip unless self.email.nil?
    self.mws_access_token = self.mws_access_token.strip unless self.mws_access_token.nil?
    self.mws_market_place_id = self.mws_market_place_id.strip unless self.mws_market_place_id.nil?
    self.seller_id = self.seller_id.strip unless self.seller_id.nil?
  end

  def update_email_over_lister
    begin
      url = "#{ENV['BASE_URL_FOR_LISTER']}api/update_account_email"
      payload = { "user_id": 123, "email": "asdasa@gmail.com" }
      HTTParty.post(url, body: payload)
    rescue  => e

    end
  end

  def key_changed(user)
    if self.seller_id != user[:seller_id]
      return true
    elsif self.mws_access_token != user[:mws_access_token]
      return true
    elsif self.mws_access_acces_key != user[:mws_access_acces_key]
      return true
    elsif self.mws_access_key_id != user[:mws_access_acces_key]
      return true
    end
    false
  end

  def get_vendors
    if self.admin?
      return self.company.vendors
    else
      return self.vendors
    end
  end

  def get_skynets
    if self.admin?
      return self.company.skynets
    else
      return self.skynets
    end
  end

  def get_weeks_last_sign
    timeDiff = Time.current - self.last_sign_in_at
    days =   (timeDiff / 1.day).round
    if days  == 7
      # return (days / 7).round
      return 1
    else
      return 0
    end
  end

  def get_days_last_sign
    timeDiff = Time.current - self.last_sign_in_at
    days =   (timeDiff / 1.day).round
    return days
  end

  def self.send_notification
    User.all.each do |user|
      weeks = user.get_weeks_last_sign()
      if weeks > 0
        @email = user.email
        UserMailer.send_signin_notification(@email).deliver_now
      end

      if user.active  && user.subscription_id.nil? && user.get_days_last_sign() > 29
        user.active = false
        user.save
      end

    end


  end

  def self.test_worker
    CheckUserMwsValidWorker.perform_async(1)
  end

  def company_exists
    if company_id.nil?
      errors.add(:email, "Company is required")
    end
  end

  def company
    current_company = super
    warehouse_worker? ? warehouse_manager.company : current_company
  end

  def full_name
    "#{first_name} #{last_name}"
  end

  def label
    ("#{first_name.presence || 'User'} - #{email}").truncate(30)
  end

  def is_owner?
    email == 'steven@wraithco.com'
  end

  def admin?
    return false if role.blank?

    role.name == Role::WAREHOUSE_MANAGER or role.name == 'Manager' or role.name == 'Warehouse'
  end

  def all_data?
    return false if role.blank?

    role.name == Role::WAREHOUSE_MANAGER or role.name == 'Manager' or
      (role.name == 'Warehouse' && is_owner_warehouse.present?)
  end

  def manager?
    role.name.include?("Manager") or role.name.include?("Warehouse")
  end

  def worker?
    role.name.include?("Worker")
  end

  def affiliate?
    role.name == "Affiliate"
  end

  def is_owner_repricer?
    email == 'steven@dailydistro.com'
  end

  def is_warehouse_owner_admin?
    owner_warehouses = User.where(company_id: Address.owner_addresses.map(&:addressable_id)).joins(:role).where(roles: {name: "Manager"}).ids
    user = self.worker? ? warehouse_manager : self
    if user.is_owner?
      true
    elsif owner_warehouses.include?(user.id) || user.is_affiliate_manager?
      true
    else
      false
    end
  end

  def as_json(options={for_drop_down: false, set_stats: false})
    super.except("updated_at", 'jti').tap do |hash|
      hash[:full_name] = full_name
      hash[:is_warehouse_owner_admin] = is_warehouse_owner_admin?
      hash[:worker_of_affiliate] = worker_of_affiliate?
      hash[:qb_accounts] = qb_accounts
      hash[:total_affiliates] = affiliates.load.size
      hash[:affiliate_manager_email] = affiliate_manager.try(:email)
      hash[:qb_subscription_id] = qb_subscription
      hash[:is_owner_warehouse] = is_owner_warehouse.present?
      hash[:pdf_image_url] = affiliate_manager.present? ? affiliate_manager.pdf_image_url : pdf_image_url
      hash[:stores_count] = stores.count
      hash[:confirmed_at] = confirmed_at
      unless options[:for_drop_down]
        hash[:role] = role
        hash[:is_admin] = admin?
        hash[:is_manager] = manager?
        hash[:last_sign_in_at] = last_sign_in_at
        hash[:payable_invoice] = payable_invoice?
        hash[:company] = company
        hash[:owner_worker] = owner_worker?
        hash[:two_step_shipping_status] = two_step_shipping_status
      end
      if options[:set_stats]
        hash[:qb_plan] = qb_subscription&.qb_plan
        hash[:total_units] = shipment_invoices.map(&:total_units).sum
        hash[:total_dollars] = qb_subscription&.qb_plan&.amount.to_f * 0.20 + shipment_invoices.map(&:total_units).sum * 0.01
      end

      if options[:affiliates].present?
        user_affiliates = affiliates.load
        start_date = Date.strptime(options[:start_date], '%d/%m/%Y') rescue DateTime.now - 1.month
        end_date = Date.strptime(options[:end_date], '%d/%m/%Y') rescue DateTime.now
        sales_data = FinancialStatsGenerator.call(user: self, start_date: start_date, end_date: end_date, for_invoices: true, exclude_without_cost: false, for_report: false)
        sales_data_without_cost = FinancialStatsGenerator.call(user: self, start_date: start_date, end_date: end_date, for_invoices: true, exclude_without_cost: true, for_report: false)
        hash[:affiliates] = user_affiliates
        hash[:active_inventory] = seller_skus.where(status: "Active").count
        hash[:total_pos] = pending_pos.where(created_at: (start_date.beginning_of_day)..(end_date.beginning_of_day)).count
        hash[:total_po_units] = pending_pos.where(created_at: (start_date.beginning_of_day)..(end_date.beginning_of_day)).sum(:order_quantity)
        hash[:total_recieved_units] = work_orders_recieved_between(start_date, end_date).sum("box_qty * case_qty")
        hash[:total_sales] = sales_data[:total_sale_amount]
        hash[:total_cost_of_inventory] = sales_data[:total_sale_cost_price]
        hash[:prep_fee] = sales_data[:prep_fee]
        hash[:beta_prep_fee] = sales_data[:beta_prep_fee]
        hash[:sale_price_profit] = sales_data[:total_sale_amount] - sales_data[:total_sale_cost_price] - sales_data[:total_amazon_fee].to_f.abs - sales_data[:total_promotions].to_f.abs - sales_data[:total_other_finances].to_f.abs - sales_data[:prep_fee]
        hash[:beta_sale_price_profit] = sales_data[:total_sale_amount] - sales_data[:total_sale_cost_price] - sales_data[:total_amazon_fee].to_f.abs - sales_data[:total_promotions].to_f.abs - sales_data[:total_other_finances].to_f.abs - sales_data[:beta_prep_fee]
        hash[:profit_without_missing_cost] = sales_data_without_cost[:total_sale_amount] - sales_data_without_cost[:total_sale_cost_price] - sales_data_without_cost[:total_amazon_fee].to_f.abs - sales_data_without_cost[:total_promotions].to_f.abs - sales_data_without_cost[:total_other_finances].to_f.abs - sales_data_without_cost[:prep_fee]
      end
    end
  end

  def sales_data(start_date, end_date)
    sales_data = FinancialStatsGenerator.call(user: self, start_date: start_date, end_date: end_date, for_invoices: true)
    {
      sales_unit: sales_data[:total_units_sold],
      sales_unit_fulfilled_by_merchant: sales_data[:total_units_sold_fulfilled_by_merchant],
      sales_unit_refund_by_merchant: sales_data[:total_units_refund_by_merchant],
      sales_unit_fulfilled_by_amazon: sales_data[:total_units_sold_fulfilled_by_amazon],
      sales_unit_refund_by_amazon: sales_data[:total_units_refund_by_amazon],

      sales_cost: sales_data[:total_sale_amount],
      sales_cost_fulfilled_by_merchant: sales_data[:total_sale_amount_fulfilled_by_merchant],
      sales_cost_refund_by_merchant: sales_data[:total_sale_amount_refund_by_merchant],
      sales_cost_fulfilled_by_amazon: sales_data[:total_sale_amount_fulfilled_by_amazon],
      sales_cost_refund_by_amazon: sales_data[:total_sale_amount_refund_by_amazon],

      cost: sales_data[:total_sale_cost_price],
      cost_fulfilled_by_merchant: sales_data[:total_sale_cost_price_fulfilled_by_merchant],
      cost_refund_by_merchant: sales_data[:total_sale_cost_price_refund_by_merchant],
      cost_fulfilled_by_amazon: sales_data[:total_sale_cost_price_fulfilled_by_amazon],
      cost_refund_by_amazon: sales_data[:total_sale_cost_price_refund_by_amazon],

      profit_with_cost: sales_data[:total_sale_amount].to_f - sales_data[:total_sale_cost_price].to_f + sales_data[:total_amazon_fee].to_f + sales_data[:total_promotions].to_f + sales_data[:total_other_finances].to_f - sales_data[:prep_fee],
      profit_with_cost_fulfilled_by_merchant: sales_data[:total_sale_amount_fulfilled_by_merchant].to_f + sales_data[:total_sale_amount_refund_by_merchant].to_f - sales_data[:total_sale_cost_price_fulfilled_by_merchant].to_f + sales_data[:total_sale_cost_price_refund_by_merchant].to_f + sales_data[:total_amazon_fee_fulfilled_by_merchant].to_f + sales_data[:total_promotions_fulfilled_by_merchant].to_f + sales_data[:total_other_finances_fulfilled_by_merchant].to_f + sales_data[:extra_charges_by_merchant].to_f,
      profit_with_cost_fulfilled_by_amazon: sales_data[:total_sale_amount_fulfilled_by_amazon].to_f +  sales_data[:total_sale_amount_refund_by_amazon].to_f - sales_data[:total_sale_cost_price_fulfilled_by_amazon].to_f + sales_data[:total_sale_cost_price_refund_by_amazon] + sales_data[:total_amazon_fee_fulfilled_by_amazon].to_f + sales_data[:total_promotions_fulfilled_by_amazon].to_f + sales_data[:total_other_finances_fulfilled_by_amazon].to_f + sales_data[:extra_charges_by_amazon].to_f - sales_data[:beta_prep_fee_for_invoices],

      extra_charges_by_merchant: sales_data[:extra_charges_by_merchant],
      extra_charges_by_amazon: sales_data[:extra_charges_by_amazon],
      prep_fee: sales_data[:prep_fee],
      beta_prep_fee: sales_data[:beta_prep_fee_for_invoices]
    }
  end

  def formatted_state_code
    warehouse_state_or_province_code.present? ? warehouse_state_or_province_code.gsub(/[a-z]+/, "").gsub(" ", "") : ""
  end

  def warehouse_address
    if [warehouse_name, warehouse_address_line1, warehouse_city, warehouse_state_or_province_code,
        warehouse_postal_code, warehouse_country_code].all?
      {
        name: warehouse_name,
        address_line1: warehouse_address_line1,
        address_line2: warehouse_address_line2,
        city: warehouse_city,
        state_or_province_code: formatted_state_code,
        postal_code: warehouse_postal_code,
        country_code: warehouse_country_code
      }
    else
      {
        name: "Sales.support Prep & Pack",
        address_line1: "36-16 29th street",
        address_line2: "",
        city: "Long Island City",
        state_or_province_code: "NY",
        postal_code: "11106",
        country_code: "US"
      }
    end
  end

  def total_inbound_shipment_boxes
    inbound_shipments.map(&:total_box_count).reject(&:nil?).sum
  end

  def total_inbound_shipment_palletes
    inbound_shipments.map(&:total_pallete_count).reject(&:nil?).sum
  end

  def self.set_user_for_client(exclude_ids = [])
    user = User.where(mws_key_valid: true).where.not(id: exclude_ids).order("RAND()").first
    user = User.where(mws_key_valid: true).order("RAND()").first if user.nil?
    user
  end

  def self.set_client_and_user
    puts 'I came here to update client and user'
    user = User.set_user_for_client
    client = user.set_client
    {client: client, user: user}
  end

  def set_client
    @client = MWS.products(
      merchant_id: try(:seller_id).try(:presence).to_s.upcase,
      aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'],
      marketplace: ENV['MARKETPLACE_ID'],
      aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
      auth_token: try(:mws_access_token).try(:presence)
    )
  end

  def set_client_for_products
    @client = MWS.fulfillment_inbound_shipment(
      merchant_id: try(:seller_id).try(:presence).to_s.upcase,
      aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'],
      marketplace: ENV['MARKETPLACE_ID'],
      aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
      auth_token: try(:mws_access_token).try(:presence)
    )
  end

  def self.set_client_and_user_for_products
    puts 'I came here to update client and user'
    user = User.set_user_for_client
    client = user.set_client_for_products
    { client: client, user: user }
  end

  def validate_mws_credentials
    @mws_token_updated = mws_access_token_changed?
    CheckValidCredentialsWorker.new.perform(id)
  end

  def walmart_credentials_present?
    walmart_consumer_key.present? and walmart_secret_key.present?
  end

  def generate_csv_for_repricing
    file_path = local_repricing_file_path
    output_file_url = "#{Rails.root}/#{file_path}"
    CSV.open(file_path, 'w') do |csv|
      csv << ["SKU", "MARKETPLACE_ID", "MIN_PRICE", "MAX_PRICE", "CURRENT_PRICE", "CURRENT_SHIPPING", "CREATED_DATE"]
      seller_skus.valid.where('min_price > 0 AND max_price > 0').each do |seller_sku|
        csv << [seller_sku.sku.to_s, seller_sku.user.mws_market_place_id, seller_sku.min_price, seller_sku.max_price,
                seller_sku.price, 0.0, seller_sku.created_at]
      end
    end
    s3_object = S3_BUCKET.put_object({ key: file_path, body: open(output_file_url, 'rb'), acl: 'public-read'})
    update_columns(repricing_file_path: s3_object.public_url)
  end

  def local_repricing_file_path
    directory_path = "repricing_csvs/#{id}"
    FileUtils.mkdir_p directory_path

    "#{directory_path}/repricing_feed_output.csv"
  end

  def generate_csv_for_affiliates
    file_path = local_affiliates_file_path
    output_file_url = "#{Rails.root}/#{file_path}"
    CSV.open(file_path, 'w') do |csv|
      csv << ["email", "salestoday", "unitstoday", "salesmonth", "unitsmonth"]
      affiliates.each do |affiliate|
        today_financial_data = affiliate.financials_data.where(FiltersService.purchase_date_query_string_for_financials(Date.today, Date.today))
        last_month_financial_data = affiliate.financials_data.where(FiltersService.purchase_date_query_string_for_financials((Date.today - 1.month), Date.today))
        csv << [affiliate.email, today_financial_data.sum(:total_income), today_financial_data.sum(:total_quantity),
                last_month_financial_data.sum(:total_income), last_month_financial_data.sum(:total_quantity)]
      end
    end
    s3_object = S3_BUCKET.put_object({ key: file_path, body: open(output_file_url, 'rb'), acl: 'public-read'})
    s3_object.public_url
  end

  def local_affiliates_file_path
    directory_path = "affiliate_files/#{id}"
    FileUtils.mkdir_p directory_path

    "#{directory_path}/affiliates.csv"
  end

  def self.affiliate_manager_information
    where(is_affiliate_manager: true).map{|user| {id: user.id, name: user.full_name, email: user.email}}
  end

  def recent_unpaid_invoice
    subscription_invoices.not_voided.last
  end

  def payable_invoice?
    recent_unpaid_invoice&.unpaid?
  end

  def generate_csv_for_bqool
    file_path = local_bqool_file_path
    output_file_url = "#{Rails.root}/#{file_path}"

    File.open(file_path, "w") do |csv|
      csv << ["FileType = repricing,  Version = 1.2.3 (Please do not edit this line or this will result in error when uploading)"].join("\t") + "\n"
      csv << ["Channel", "SellerSku", "Cost", "Additional Cost", "Rule Name", "Min Price", "Max Price", "Shipping", "add-delete", "Group", "Enable Repricing"].join("\t") + "\n"
      seller_skus.valid.where('min_price > 0 AND max_price > 0').each do |seller_sku|
        csv << ['Amazon US', seller_sku.sku.to_s, seller_sku.pack_cost, additional_cost, 'Compete for the Buy Box - Maximize Profit',
                seller_sku.min_price, seller_sku.max_price, 0, 'a', '', 1].join("\t") + "\n"
      end
    end
    s3_object = S3_BUCKET.put_object({ key: file_path, body: open(output_file_url, 'rb'), acl: 'public-read'})
    update_columns(bqool_file_path: s3_object.public_url)
    s3_object.public_url
  end

  def local_bqool_file_path
    directory_path = "bqool_csvs/#{id}"
    FileUtils.mkdir_p directory_path

    "#{directory_path}/#{full_name.first(25)} - bqool.tsv"
  end

  def current_subscription
    SubscriptionPlansManagementService.new(self).get_subscription
  end

  def cancel_subscription
    begin
      if stripe_subscription_id.present?
        Stripe::Subscription.delete(stripe_subscription_id)
        puts 'Deleted subscription'
      end
    rescue => error
      puts error
    end
  end

  def surcharge_according_to_total sub_total
    begin
      surcharge = (sub_total * 3.5 * 0.01)
      surcharge = default_source_bank? ? 0 : surcharge
    rescue => e
    end
    surcharge
  end

  def all_sources
    begin
      customer_object = Stripe::Customer.retrieve(stripe_id)
      customer_object.sources.data
    rescue => e
      []
    end
  end

  def default_source
    begin
      customer_object = Stripe::Customer.retrieve(stripe_id)
      default_source_id = customer_object.default_source
      default_source = all_sources.select{|source| source.id == default_source_id }.first
    rescue => e
      nil
    end
  end

  def default_source_bank?
    default_source.present? && default_source.object == "bank_account"
  end

  def has_affiliate?(affiliate_user)
    affiliates.find_by(id: affiliate_user.id).present?
  end

  def warehouse_worker?
    warehouse_manager_id.present?
  end

  def owner_worker?
    warehouse_manager.present? && warehouse_manager.is_owner?
  end

  def declined_invoices_present?
    shipment_invoices.approved_and_declined.present?
  end

  def is_affiliate?
    affiliate_manager.present?
  end

  def affiliate_manager_company
    is_affiliate? ? affiliate_manager.company : company
  end

  def pending_pos_for_work_orders
    total_pos = PendingPo.normal_pos.joins(pending_po_index: {vendor: :user})
    pending_pos_ids = (total_pos.where(users: {id: id}).ids + total_pos.where(pending_po_indices: {distro_user_id: id}).ids).uniq - (total_pos.where.not(pending_po_indices: {distro_user_id: [nil, id]}).ids).uniq
    pending_pos_ids += total_pos.where(users: {id: affiliates.ids}).ids if is_affiliate_manager?
    total_pos.where(id: pending_pos_ids.uniq)
  end

  def work_orders_for_affiliates
    affiliate_work_orders = OutboundShipment.joins(vendoritem: {vendor: :user}).where(users: {id: affiliates.ids}).ids
    work_orders = OutboundShipment.where(id: [self.work_orders.ids])
    work_orders = work_orders.or(OutboundShipment.where(id: affiliate_work_orders)) if is_affiliate_manager?

    work_orders.where(removal_label_status: nil)
  end

  def inbound_shipments_for_work_order
    owner_ids = if warehouse_worker?
                  warehouse_manager_id
                elsif is_affiliate_manager?
                  [id, affiliates.ids]
                else
                  id
                end
    final_owner_ids = Array(owner_ids).reject(&:blank?).flatten
    shipments = InboundShipment.where(generated_by_id: final_owner_ids).or(InboundShipment.where(user_id: final_owner_ids))
  end

  def worker_of_affiliate?
    warehouse_manager.present? && warehouse_manager.is_affiliate_manager?
  end

  def global_workable?
    is_owner? || owner_worker? || is_affiliate_manager? || worker_of_affiliate?
  end

  def vendors_for_workers
    total_vendors = Vendor.joins(:pending_po_indices, :user)
    vendors = if is_affiliate_manager?
                total_vendors.where(users: {id: [affiliates.ids, id].flatten})
              elsif worker_of_affiliate?
                total_vendors.where(users: {id: [warehouse_manager.affiliates.ids, warehouse_manager_id].flatten})
              elsif warehouse_worker?
                total_vendors.where(users: {id: warehouse_manager_id})
              else
                self.vendors
              end
    vendors
  end

  def generatre_csv_for_repricing
    directory_path = "public/repricers_csvs"
    FileUtils.mkdir_p directory_path

    file_path = Rails.root.join(directory_path,"#{id}.csv")
    CSV.open(file_path, "w") do |csv|
      csv << ["SKU", "COST_PRICE", "BUNDLE_QUANTIY"]
      seller_skus.where('cost IS NOT NULL AND cost > ?', 0).each do |ssku|
        csv << [ssku.sku, ssku.cost, ssku.pack_count]
      end
    end
    key = "repricing_daily_csv_#{id}"
    key += "_#{Rails.env}" if !(Rails.env.production?)

    s3_object = S3_BUCKET.put_object({ key: "#{key}.csv", body: open(file_path, 'rb'), acl: 'public-read'})
    File.delete(file_path) if file_path.present?
    s3_object
  end

  def current_plan
    current_subscription[:subscription]&.items&.data&.first&.plan
  end

  def with_basic_plan?
    (qb_subscription || cancelled_qb_subscription)&.qb_plan&.name == "Basic"
  end

  def normal_user?
    !(admin?)
  end

  def last_report_ran_at
    mws_report_requests.where(report_type: "_GET_MERCHANT_LISTINGS_ALL_DATA_", report_read_status: "read").last&.created_at
  end

  def manage_mws_credentials
    if seller_id_changed? || mws_access_token_changed?
      message, status = CheckValidCredentialsWorker.new.keys_valid?(seller_id, mws_access_token)
      if !(status)
        self.seller_id = "#{seller_id}-error"
        self.mws_access_token = "#{mws_access_token}-error"
        errors.add(:base, "Invalid Credentials: #{message}")
      else
        begin
          payload = {
            "id": id,
            "sellerId": seller_id,
            "mwsAuthToken": mws_access_token
          }
          HTTParty.put("#{ENV["REPRICER_BASE_URL"]}local/users/#{id}/update-user-subscriptions", body: payload.to_json, headers: { 'Content-Type' => 'application/json', })
          SwitchUserToSpService.new(self).refresh_token if self.refresh_token.nil?
        rescue => e
          puts e
        end
        true
      end
    else
      return true
    end
  end

  def update_auto_ordering_auth_token
    if auto_ordering_auth_token.blank? && walmart_consumer_key.present? && walmart_secret_key.present? && Rails.env.production?
      payload = {
        name: full_name,
        email: email,
        consumerKey: walmart_consumer_key,
        secretKey: walmart_secret_key
      }
      response = HTTParty.post("#{ENV['AO_API_URL']}/unauthorized/add_supplier", body: payload.to_json, headers: { 'Content-Type' => 'application/json', })
      if response.parsed_response["success"]
        update_columns(auto_ordering_auth_token: response.parsed_response["createRes"]["authToken"])
        return true
      else
        errors.add(:base, response.parsed_response["message"])
        return false
      end
    end
  end

  def manage_walmart_credentials_for_auto_ordering
    if auto_ordering_auth_token.present? && walmart_consumer_key.present? && walmart_secret_key.present? && Rails.env.production?
      payload = {
        consumerKey: walmart_consumer_key,
        secretKey: walmart_secret_key
      }
      headers = {
        'Content-Type' => 'application/json',
        'Authorization' => "Bearer #{auto_ordering_auth_token}"
      }
      HTTParty.put("#{ENV['AO_API_URL']}/supplier/update-supplier", body: payload.to_json, headers: headers)
    end
  end

  def update_email_over_auto_ordering
    if auto_ordering_auth_token.present? && email_changed? && Rails.env.production?
      payload = {
        email: email
      }
      headers = {
        'Content-Type' => 'application/json',
        'Authorization' => "Bearer #{auto_ordering_auth_token}"
      }
      response = HTTParty.put("#{ENV['AO_API_URL']}/supplier/update-supplier", body: payload.to_json, headers: headers)
      if response.parsed_response["success"]
        update_columns(auto_ordering_auth_token: response.parsed_response["authToken"])
        return true
      else
        errors.add(:base, response.parsed_response["message"])
        return false
      end
    end
  end

  def manage_walmart_credentials
    if (walmart_consumer_key_changed? || walmart_secret_key_changed?) and Rails.env.production?
      if check_walmart_credentials?
        return true
      else
        update_columns(walmart_consumer_key: nil, walmart_secret_key: nil)
      end
    else
      return true
    end
  end

  def update_refresh_token_over_lister
    if (refresh_token_changed?) and Rails.env.production?
      payload = {
        sales_support_user_id: id,
        refresh_token: refresh_token
      }
      response = HTTParty.post(ENV["LISTER_APP_URL"] + "/api/sp_api_refresh_token", body: payload.to_json, headers: { 'Content-Type' => 'application/json', })
      if response.parsed_response["success"]
        return true
      else
        errors.add(:base, response.parsed_response["message"])
      end
    end
  end

  def check_walmart_credentials?
    payload = {
      account_title: account_title_for_lister,
      walmart_public_key: walmart_consumer_key,
      walmart_secret_key: walmart_secret_key,
      user_id: id,
      email: email
    }
    response = HTTParty.post(ENV["LISTER_APP_URL"] + "/api/validate_credentials", body: payload.to_json, headers: { 'Content-Type' => 'application/json', })
    puts response.parsed_response
    if response.parsed_response["success"]
      return true
    else
      errors.add(:base, response.parsed_response["message"])
      return false
    end
  end

  def manage_walmart_informed_service
    if (informed_marketplace_id_changed? || informed_api_key_flag_changed? || informed_marketplace_key_changed?) and Rails.env.production?
      payload = {
        user_id: id,
        informed_marketplace_id: informed_marketplace_id,
        informed_marketplace_key: informed_marketplace_key,
        enabled: informed_api_key_flag
      }
      response = HTTParty.post(ENV["LISTER_APP_URL"] + "/api/informed/update_informed_api", body: payload.to_json, headers: { 'Content-Type' => 'application/json', })
      if response.parsed_response["success"]
        return true
      else
        errors.add(:base, response.parsed_response["message"])
        update_columns(informed_marketplace_id: nil, informed_marketplace_key: nil, informed_api_key_flag: false)
        throw :abort
      end
    end
  end

  def is_owner_warehouse
    company&.addresses&.find_by(owner_address: true)
  end

  def work_orders_recieved_between(start_date, end_date)
    work_orders.where(created_at: (start_date.beginning_of_day)..(end_date.end_of_day))
  end

  def user_name
    "#{first_name.downcase}#{last_name.downcase}-#{id}".strip
  end

  def owner_warehouses
    warehouse = company&.addresses&.find_by(owner_address: true)
    warehouse = warehouse.present? ? warehouse : company&.addresses&.find_by(default_address: true)
    warehouse = warehouse&.warehouse_address_for_internal_storage(id)
  end

  def generate_temp_password
    id.to_s + created_at.to_i.to_s
  end

  def is_not_special_user?
    email != "test@sales.support.com"
  end

  def update_crendetial_over_repricer
    begin
      url = "#{ACTION_URL_FOR_REPRICER}user/#{id}"
      body = {
        "set": {
          "mws.authToken": mws_access_token
        }
      }

      response = HTTParty.put(url, body: body.to_json)
    rescue => e
      ExceptionNotifier.notify_exception(
        e,
        data: { user_id: id, error: "Error in Repricer #{e}"}
      )
    end
  end

  def update_crendetial_over_ao
    begin
      url = "https://ao-api.sales.support/api/v1/unauthorized/add-amazon-supplier"
      body = {
        "name": full_name,
        "email": email,
        "refreshToken": refresh_token
      }

      response = HTTParty.post(url, body: body.to_json, headers: { 'Content-Type' => 'application/json' })
      if response.dig('createRes', 'authToken')
        update(auto_ordering_auth_token: response['createRes']['authToken'])
      end
    rescue => e
      ExceptionNotifier.notify_exception(
        e,
        data: { user_id: id, error: "Error in Repricer #{e}"}
      )
    end
  end 

  def account_title_for_lister(account_type = 'Walmart')
    "#{account_type}-#{user_name}".upcase
  end

  def walmart_creds
    {
      consumer_key: walmart_consumer_key,
      secret_key: walmart_secret_key
    }
  end

  def referral_code
    warehouse_worker? ? warehouse_manager.referral_code : super
  end

  def amazon_creds
    {
      "seller_id": seller_id,
      "mws_access_token": mws_access_token
    }
  end

  def charge_subscription_if_declined
    return unless qb_subscription
    return if ((trial_start_at + 30.days) > DateTime.now) && trial_subscription_id == qb_subscription.id
    return unless qb_subscription.charge_status != 'CAPTURED'

    plan = qb_subscription.qb_plan
    sales_stats = sales_data(Time.now - 1.month, Time.now)
    amount = sales_stats[:sales_cost].to_f > 100_000 ? plan.amount + 200 : plan.amount
    charge = ChargeSubscription.new.charge_from_qb(amount, self, qb_subscription, plan)
    update_columns(valid_subscription: true) if charge[:result]['status'] == 'CAPTURED' || amount.zero?
  end

  def manage_referral_code
    return if referral_code.present?

    parsed_id = id.to_s.rjust(5, '0')
    update_columns(referral_code: "#{initals}#{parsed_id}")
  end

  def initals
    "#{first_name.to_s.first.presence or 's'}#{last_name.to_s.first.presence or 's'}".upcase
  end

  private

  def add_jti
    self.jti ||= SecureRandom.uuid
  end

  def generate_jwt
    JWT.encode({ id: id,
                exp: 5.days.from_now.to_i },
               Rails.env.devise.jwt.secret_key)
  end

  def password_complexity
    return if password.blank? || password =~ /(?=.*?[A-Z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{12,70}$/

    errors.add :password, 'must contain atleast one uppercase letter, one number, one special character and must be of 12 characters minimum'
  end

  def set_role
    self.role_id = Role.find_by(name: Role::PUBLIC_USER).try(:id)
    self.role_id = Role.find_by(name: "Buyer").try(:id) if self.role_id.nil?
  end
end
