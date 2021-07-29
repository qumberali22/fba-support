# frozen_string_literal: true

class UserInventoryUpdater < ApplicationService
  attr_accessor :user, :client

  MWS_DEVELOPER_ID     = ENV['AWS_ACCESS_KEY_ID']
  MWS_DEVELOPER_SECRET = ENV['AWS_SECRET_ACCESS_KEY']

  INVENTORY_HISTORY_STATS_SQL = <<-SQL.squish
    COUNT(DISTINCT IF(inventory_histories.created_at BETWEEN '#{(Time.now - 1.days).to_s(:db)}' AND '#{Time.now.to_s(:db)}', DATE(inventory_histories.created_at), null)) AS count_for_1_day,
    COUNT(DISTINCT IF(inventory_histories.created_at BETWEEN '#{(Time.now - 7.days).to_s(:db)}' AND '#{Time.now.to_s(:db)}', DATE(inventory_histories.created_at), null)) AS count_for_7_days,
    COUNT(DISTINCT IF(inventory_histories.created_at BETWEEN '#{(Time.now - 30.days).to_s(:db)}' AND '#{Time.now.to_s(:db)}', DATE(inventory_histories.created_at), null)) AS count_for_30_days,
    COUNT(DISTINCT IF(inventory_histories.created_at BETWEEN '#{(Time.now - 60.days).to_s(:db)}' AND '#{Time.now.to_s(:db)}', DATE(inventory_histories.created_at), null)) AS count_for_60_days,
    COUNT(DISTINCT IF(inventory_histories.created_at BETWEEN '#{(Time.now - 90.days).to_s(:db)}' AND '#{Time.now.to_s(:db)}', DATE(inventory_histories.created_at), null)) AS count_for_90_days,
    COUNT(DISTINCT IF(inventory_histories.created_at BETWEEN '#{(Time.now - 360.days).to_s(:db)}' AND '#{Time.now.to_s(:db)}', DATE(inventory_histories.created_at), null)) AS count_for_360_days
  SQL

  def initialize(user:)
    @user   = user
    @client = create_client
  end

  def call
    return unless client

    update_inventory
  end

  private

  def create_client
    return if user.nil?

    MWS.reports(marketplace: user.mws_market_place_id,
                merchant_id: user.seller_id.to_s.upcase,
                aws_access_key_id: MWS_DEVELOPER_ID,
                auth_token: user.mws_access_token,
                aws_secret_access_key: MWS_DEVELOPER_SECRET)
  end

  def update_inventory
    reports = user.mws_report_requests.readable_listed.where(report_type: '_GET_FBA_MYI_UNSUPPRESSED_INVENTORY_DATA_')
    report_request = reports.last
    return if report_request.blank?

    begin
      report = @client.get_report(report_request.report_id)&.parse

      update_seller_skus(report)
    rescue StandardError => e
      puts e
    end
    reports.update_all(report_read_status: 'read')
  end

  def update_seller_skus(report)
    inventory_histories = []
    columns_for_inventory_histories = [:id, :price, :fulfillable_quantity, :unsellable_quantity, :reserved_quantity, :total_quantity, :per_unit_volume, :inbound_working_quantity, :inbound_shipped_quantity, :inbound_receiving_quantity, :seller_sku_id]
    seller_skus = []
    columns_for_seller_skus = [:id, :unsellable_quantity, :final_fullfillable_quantity, :reserved_quantity, :inbound_quantity]
    seller_skus_ids_in_report = []
    report.each do |line|
      seller_sku = user.seller_skus.find_by(sku: line['sku'])
      next if seller_sku.nil?

      if seller_sku.inventory_histories&.last&.created_at&.to_date == Date.current
        inventory_history =  seller_sku.inventory_histories&.last
      else
        inventory_history = seller_sku.inventory_histories.create
      end

      seller_skus_ids_in_report << seller_sku.id
      inventory_histories << {id: inventory_history.id,
                              price: line['your-price'],
                              fulfillable_quantity: line['afn-fulfillable-quantity'],
                              unsellable_quantity: line['afn-unsellable-quantity'],
                              reserved_quantity: line['afn-reserved-quantity'],
                              total_quantity: line['afn-total-quantity'],
                              per_unit_volume: line['per-unit-volume'],
                              inbound_working_quantity: line['afn-inbound-working-quantity'],
                              inbound_shipped_quantity: line['afn-inbound-shipped-quantity'],
                              inbound_receiving_quantity: line['afn-inbound-receiving-quantity'],
                              seller_sku_id: seller_sku.id
                            }

      seller_skus << {id: seller_sku.id,
                        final_fullfillable_quantity: line['afn-fulfillable-quantity'],
                        unsellable_quantity: line['afn-unsellable-quantity'],
                        reserved_quantity: line['afn-reserved-quantity'],
                        inbound_quantity: line["afn-inbound-working-quantity"].to_i + line["afn-inbound-shipped-quantity"].to_i + line["afn-inbound-receiving-quantity"].to_i
                    }
    end

    seller_skus.each_slice(400) do |sku_batch|
      SellerSku.import(columns_for_seller_skus, sku_batch, on_duplicate_key_update: [:unsellable_quantity, :final_fullfillable_quantity, :reserved_quantity, :inbound_quantity])
    end

    skus_not_in_report = user.seller_skus.valid.where.not(id: seller_skus_ids_in_report)
    skus_not_in_report.update_all(unsellable_quantity: 0, unsellable_quantity:0, reserved_quantity: 0, inbound_quantity: 0)

    skus_not_in_report.each do |seller_sku|
      sku_inventory_histories = seller_sku.inventory_histories
      next if seller_sku.inventory_histories.blank?

      if sku_inventory_histories&.last&.created_at&.to_date == Date.current
        inventory_history =  sku_inventory_histories&.last
      else
        inventory_history = seller_sku.inventory_histories.create
      end

      inventory_histories << {id: inventory_history.id,
        price: 0,
        fulfillable_quantity: 0,
        unsellable_quantity: 0,
        reserved_quantity: 0,
        total_quantity: 0,
        per_unit_volume: 0,
        inbound_working_quantity: 0,
        inbound_shipped_quantity: 0,
        inbound_receiving_quantity: 0,
        seller_sku_id: inventory_history&.seller_sku&.id
      }
    end

    inventory_histories.each_slice(400) do |inventory_history_batch|
      InventoryHistory.import(columns_for_inventory_histories, inventory_history_batch, on_duplicate_key_update: [:fulfillable_quantity, :unsellable_quantity, :reserved_quantity, :total_quantity, :inbound_working_quantity, :inbound_shipped_quantity, :inbound_receiving_quantity])
    end
  end

end
