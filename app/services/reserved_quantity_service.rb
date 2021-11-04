# frozen_string_literal: true

class ReservedQuantityService < ApplicationService
  attr_accessor :user, :client

  def initialize(user:)
    @user   = user
    @client = create_client
  end

  def call
    return unless client

    update_reserved_quantity
  end

  private

  def create_client
    return if user.nil?

    MWS.reports(
      marketplace: user.mws_market_place_id,
      merchant_id: user.seller_id.to_s.upcase,
      aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
      auth_token: user.mws_access_token,
      aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'] )
  end

  def update_reserved_quantity
    reports = user.mws_report_requests.readable_listed.where(report_type: '_GET_RESERVED_INVENTORY_DATA_')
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
    seller_skus = []
    columns = [:id, :reserved_quantity, :reserved_fc_processing, :reserved_fc_transfers, :reserved_customerorders]
    seller_skus_ids_in_report = []
    report.each do |line|
      seller_sku = user.seller_skus.find_by(sku: line['sku'])
      next if seller_sku.nil?

      seller_skus_ids_in_report << seller_sku.id
      seller_skus << {
        id: seller_sku.id,
        reserved_quantity: line['reserved_qty'],
        reserved_fc_processing: line['reserved_fc-processing'],
        reserved_fc_transfers: line['reserved_fc-transfers'],
        reserved_customerorders: line['reserved_customerorders']
      }
    end
    user.seller_skus.valid.where.not(id: seller_skus_ids_in_report).update_all(reserved_quantity: 0, reserved_fc_processing: 0, reserved_fc_transfers:0, reserved_customerorders: 0)

    seller_skus.each_slice(400) do |seller_sku_batch|
      SellerSku.import(columns, seller_sku_batch, on_duplicate_key_update: [:reserved_quantity, :reserved_fc_processing, :reserved_fc_transfers, :reserved_customerorders])
    end

    OwnInformation.find_or_create_by(user_id: user.id).calculate_used_storage
  end
end
