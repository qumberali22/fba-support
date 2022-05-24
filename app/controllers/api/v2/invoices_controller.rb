# frozen_string_literal: true

# Controller Class for managing shipment invoices
class Api::V2::InvoicesController < ActionController::API
  include ::UsersHelper
  before_action :authenticate_user!
  before_action :generate_invoices_folder, only: :email_invoice

  def index
    if params[:shipment_invoice_id].present?
      render json: { success: true, invoice: ShipmentInvoice.find(params[:shipment_invoice_id]) }, status: 200
      return
    end
    @invoices = current_user_invoices
    filter_records
    sort_records

    total_invoices = @invoices.count
    @invoices = @invoices.page(params[:page] || 1).per(params[:per_page] || 10) if params[:page] && params[:per_page]
    render json: {
      invoices: @invoices.as_json(methods: %i[shipped_at total_boxes credit_card_surcharge pallet_cost tax]),
      total_records: total_invoices
    }
  end

  def show
    @shipment_invoice = ShipmentInvoice.find_by(id: params[:id])

    @shipment_invoice_items = @shipment_invoice.shipment_invoice_items
    render json: {
      status: 200,
      shipment_invoice: @shipment_invoice.as_json(
        methods: %i[current_default_source_bank account_last_four]
      ),
      shipment_invoice_items: @shipment_invoice_items.as_json(methods: :outbound_shipments)
    }
  end

  def archive_all
    shipment_invoices = ShipmentInvoice.where(id: params[:ids])
    count = shipment_invoices.update_all(archived: true)
    response = { status: 200, message: "#{count} Invoice(s) archived successfully!", success: true }
    render json: response
  end

  def update
    @shipment_invoice = ShipmentInvoice.find_by(id: params[:id])
    @shipment_invoice.update(shipment_invoice_params)
    response = if @shipment_invoice.save
                 { status: 200, shipment_invoice: @shipment_invoice.as_json({ include_shipment_items: true }) }
               else
                 { status: 400, error: @shipment_invoice.errors.full_messages }
               end
    render json: response
  end

  def update_invoice
    @shipment_invoice = ShipmentInvoice.find_by(id: params[:id])
    @shipment_invoice.update(shipment_invoice_params)
    response = if @shipment_invoice.save
                 { status: 200, shipment_invoice: @shipment_invoice.as_json({ include_shipment_items: true }) }
               else
                 { status: 400, error: @shipment_invoice.errors.full_messages }
               end
    render json: response
  end

  def aggregate_records
    @invoices = current_user_invoices
    filter_records

    aggregated_record = {
      total_invoices_records: @invoices.sum(&:total_with_surcharge).round(2),
      credit_records: @invoices.sum { |invoice| invoice.discount.to_f }.round(2),
      product_total_records: @invoices.sum(&:product_cost).round(2),
      prep_total_records: @invoices.sum(&:prep_total).round(2),
      pallet_cost_records: @invoices.sum(&:pallet_cost).round(2),
      tax_records: @invoices.sum(&:tax).round(2),
      shipped_cost_records: @invoices.sum { |invoice| invoice.shipping_handling_fee.to_f }.round(2),
      credit_card_surcharge_records: @invoices.sum { |invoice| invoice.credit_card_surcharge.to_f }.round(2)
    }
    render json: { status: 200, aggregated_record: aggregated_record }
  end

  def filter_records
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    filters = params[:filters_hash][:filters] || [];
    return if filters.count <= 0

    @invoices = @invoices.joins(:inbound_shipment)
    format_filters
    shipment_filter_string = 'lower(shipment_invoice_items.upc) LIKE :search_term OR lower(shipment_invoice_items.vendor_sku) LIKE :search_term OR lower(shipment_invoice_items.title) LIKE :search_term OR lower(shipment_invoices.name) LIKE :search_term OR lower(inbound_shipments.shipment_id) LIKE :search_term OR lower(shipment_invoices.shipment_name) LIKE :search_term OR lower(inbound_shipments.name) LIKE :search_term'
    filters.each do |filter|
      if filter[:field] == 'invoiceType'
        @invoices = @invoices.where.not(archived: true) if filter[:value] == 'not_archived'
        @invoices = @invoices.where(archived: true) if filter[:value] == 'archived'
        @invoices = @invoices.where.not(approval_date: nil) if filter[:value] == 'approval_date'
        @invoices = @invoices.where.not(paid_date: nil) if filter[:value] == 'paid_date'
      end
      @invoices = @invoices.where(inbound_shipments: { user_id: filter[:value] }) if filter[:field] == 'user_id' && filter[:value].present?
      @invoices = @invoices.where(inbound_shipments: { city: filter[:value] }) if filter[:field] == 'city' && filter[:value].present?
      @invoices = @invoices.where(shipment_filter_string, search_term: "%#{filter[:value].downcase}%") if (filter[:field] == 'keyword' and filter[:value].present?)
      @invoices = @invoices.where(approval_date: nil) if filter[:field] == 'pending_approval' && filter[:value] == true
      @invoices = @invoices.where(approval_date: filter[:value][:from].to_date.beginning_of_day..filter[:value][:to].to_date.end_of_day) if filter[:field] == 'approval_date' and filter[:value]
      @invoices = @invoices.where(created_at: filter[:value][:from].to_date.beginning_of_day..filter[:value][:to].to_date.end_of_day) if filter[:field] == 'created_at' and filter[:value]
      @invoices = @invoices.where(inbound_shipments: { shipped_at: filter[:value][:from].to_date.beginning_of_day..filter[:value][:to].to_date.end_of_day }) if filter[:field] == 'shipped_date' and filter[:value]
    end
  end

  def users
    response = if current_user.is_affiliate_manager?
                 @users = current_user.affiliates.push(current_user)
                 { users: users_hash(@users) }
               elsif current_user.is_owner?
                 @users = User.joins(inbound_shipments: :shipment_invoice).distinct
                 {
                   users: users_hash(@users)
                 }
               else
                 {
                   status: 404,
                   message: 'You are not allowed to do this action',
                   users: []
                 }
               end
    render json: response
  end

  def manage_prep_fee
    shipment_invoice = ShipmentInvoice.find_by(id: params[:id])
    prep_charges = shipment_invoice.preparation_charges
                                   .find_or_create_by(charge_type: params[:charge_type])
    prep_charges.update(
      unit_price: params[:unit_price],
      units: params[:units]
    )
    render json: {
      shipment_invoice: shipment_invoice.as_json
    }
  end

  def remove_prep_fee
    prep_charge = PreparationCharge.find_by(id: params[:preparation_charge_id])
    prep_charge.destroy
    render json: {
      success: true
    }
  end

  def email_invoice
    unless Rails.env.production?
      render json: { status: 500, error: 'You cannot send email !' }
      return
    end
    shipment_invoice = ShipmentInvoice.find_by(id: params[:id])
    user = shipment_invoice.inbound_shipment.user
    base64_file = params[:file].tempfile.open.read
    invoice_name = "#{shipment_invoice.name} #{shipment_invoice.shipment_id}"
    File.open(Rails.root.join('public', 'invoices', "#{invoice_name}.pdf"), 'wb') do |file|
      file.write(base64_file)
    end
    UserMailer.send_shipment_invoice(user, invoice_name).deliver_now
    render json: { success: true }
  end

  def user_invoices
    @invoices = ShipmentInvoice.where.not(approval_date: nil).joins(:inbound_shipment)
                               .where(inbound_shipments: { user_id: current_user.id })
    @invoices = @invoices.joins(:shipment_invoice_items).distinct
    filter_records
    sort_records

    total_invoices = @invoices.count
    @invoices = @invoices.page(params[:page] || 1).per(params[:per_page] || 10)
    render json: {
      invoices: @invoices,
      total_records: total_invoices
    }
  end

  def approve
    @shipment_invoice = ShipmentInvoice.find_by(id: params[:id])
    if @shipment_invoice.archived?
      render json: {
        success: false,
        shipment_invoice: @shipment_invoice.as_json(
          methods: [:current_default_source_bank, :account_last_four]
        ),
        shipment_invoice_items: @shipment_invoice.shipment_invoice_items.as_json,
        message: 'Cannot approve archived Invoices'
      }, status: 422
    end
    @shipment_invoice.update(approval_date: params[:approval_date], chargeable_total: params[:chargeable_total])
    if @shipment_invoice.approval_date.present?
      directory_name = 'public/invoices'
      Dir.mkdir(directory_name) unless File.exist?(directory_name)

      base64_file = params[:file].tempfile.open.read
      invoice_name = "#{@shipment_invoice.name} #{@shipment_invoice.shipment_id}"
      File.open(Rails.root.join('public', 'invoices', "#{invoice_name}.pdf"), 'wb') do |file|
        file.write(base64_file)
      end
      UserMailer.shipment_invoice_approved(@shipment_invoice.inbound_shipment.user, @shipment_invoice, invoice_name)
                .deliver_now
      if @shipment_invoice.grand_total != params[:chargeable_total].to_f.round(2)
        UserMailer.notify_total_mismatch(@shipment_invoice, params[:chargeable_total].to_f).deliver_now
      end
      # else
      # UserMailer.shipment_invoice_disapproved(@shipment_invoice.inbound_shipment.user, @shipment_invoice, invoice_name)
      #           .deliver_now
    end

    render json: {
      success: true,
      shipment_invoice: @shipment_invoice.as_json(
        methods: %i[current_default_source_bank account_last_four]
      ),
      shipment_invoice_items: @shipment_invoice.shipment_invoice_items.as_json
    }, status: 200
  end

  def cities
    cities = if current_user.admin?
               InboundShipment.pluck(:city).uniq
             else
               current_user.inbound_shipments.pluck(:city).uniq
             end
    render json: {
      cities: cities
    }
  end

  def current_user_invoices
    if current_user.is_affiliate_manager?
      affiliates_ids = current_user.affiliates.ids.push(current_user.id)
      @invoices = ShipmentInvoice.joins(:inbound_shipment).where(inbound_shipments: { user_id: affiliates_ids })
    elsif current_user.is_owner?
      @invoices = ShipmentInvoice.all
    elsif current_user.is_owner_warehouse
      @invoices = ShipmentInvoice.joins(inbound_shipment: :pending_po_index)
                                 .where(pending_po_indices: { company_address_id: current_user.is_owner_warehouse.id })
    else
      @invoices = current_user.shipment_invoices
    end
    @invoices = @invoices.joins(:shipment_invoice_items).distinct
  end

  def stats
    unless current_user.admin? || current_user.is_affiliate_manager?
      render json: {
        success: false,
        message: 'You are not authorized to view invoice stats'
      }, status: 401
      return
    end
    @invoices = current_user_invoices
    approved_but_declined       = @invoices.approved.declined
                                           .sum('chargeable_total + (chargeable_total * 3.5 * 0.01)').to_f
    approved_but_not_charged    = @invoices.approved.not_charged
                                           .sum('chargeable_total + (chargeable_total * 3.5 * 0.01)').to_f
    cash_received_in_5_days     = @invoices.paid_between(5.days.ago, Time.now)
                                           .sum('chargeable_total + (chargeable_total * 3.5 * 0.01)').to_f
    cash_coming_in_5_days       = @invoices.approved.not_charged.not_declined
                                           .sum('chargeable_total + (chargeable_total * 3.5 * 0.01)').to_f
    prep_charge_in_next_5_days  = @invoices.approved.not_charged.not_declined.sum(&:prep_total).to_f
    prep_charged_in_last_5_days = @invoices.paid_between(5.days.ago, Time.now).sum(&:prep_total).to_f
    cost_in_next_5_days         = @invoices.approved.not_charged.not_declined.joins(:shipment_invoice_items)
                                           .where(shipment_invoice_items: { include_cost: true })
                                           .sum('shipment_invoice_items.total_price').to_f
    cost_in_last_5_days         = @invoices.paid_between(5.days.ago, Time.now).joins(:shipment_invoice_items)
                                           .where(shipment_invoice_items: { include_cost: true })
                                           .sum('shipment_invoice_items.total_price').to_f

    others_in_next_5_days       = (cash_coming_in_5_days - prep_charge_in_next_5_days - cost_in_next_5_days).to_f
    others_in_last_5_days       = (cash_received_in_5_days - prep_charged_in_last_5_days - cost_in_last_5_days).to_f

    render json: {
      success: true,
      approved_but_declined: approved_but_declined.round(2),
      approved_but_not_charged: approved_but_not_charged.round(2),
      cash_received_in_5_days: cash_received_in_5_days.round(2),
      cash_coming_in_5_days: cash_coming_in_5_days.round(2),
      prep_charge_in_next_5_days: prep_charge_in_next_5_days.round(2),
      prep_charged_in_last_5_days: prep_charged_in_last_5_days.round(2),
      cost_in_next_5_days: cost_in_next_5_days.round(2),
      cost_in_last_5_days: cost_in_last_5_days.round(2),
      others_in_next_5_days: others_in_next_5_days.round(2),
      others_in_last_5_days: others_in_last_5_days.round(2)
    }, status: 200
  end

  def update_bol_date
    @shipment_invoice = ShipmentInvoice.find_by(id: params[:id])
    if params[:bol_date]
      @shipment_invoice.update(bol_date: params[:bol_date])
      response = { status: 200, message: 'Bol Date updated successfully!' }
    else
      response = { status: 400, message: 'Please enter the Date!' }
    end
    render json: response
  end

  private

  def format_filters
    params[:filters_hash][:filters].each do |filter|
      next unless filter[:field] == 'status' || filter[:field] == 'condition'
      next unless filter[:value].present?

      # converting single string search to array to make search uniform with IN Operator for queries
      filter[:value] = [filter[:value]] unless filter[:value].kind_of?(Array)
      filter[:value] = filter[:value].select(&:present?)
    end
  end

  def sort_records
    sort_options = params[:filters_hash][:sortOptions] || {}
    return if sort_options.length <= 0

    order_string = FiltersService.get_order_string_for_invoies(sort_options)

    return unless order_string != ''

    @invoices = @invoices.order(order_string)
  end

  def generate_invoices_folder
    directory_name = 'public/invoices'
    Dir.mkdir(directory_name) unless File.exist?(directory_name)
  end

  def shipment_invoice_params
    params[:shipment_invoice] = JSON.parse(params[:shipment_invoice]) rescue params[:shipment_invoice]
    params.require(:shipment_invoice).permit(
      :name,
      :ship_to,
      :bill_to,
      :new_boxes,
      :pallete_labels,
      :pallets,
      :box_labels,
      :mix_2d_labels,
      :sold_as_set_count,
      :discount,
      :tax_rate,
      :shipping_handling_fee,
      :paid_date,
      :shipment_name,
      :approval_date,
      :archived,
      :notes,
      shipment_invoice_items_attributes: [
        :id,
        :title,
        :vendor_sku,
        :upc,
        :quantity,
        :quantity_in_case,
        :cost,
        :total_price,
        :include_cost,
        :pack_quantity,
        :include_prep_fee
      ],
      preparation_charges_attributes: [
        :id,
        :charge_type,
        :units,
        :unit_price,
        :_destroy
      ]
    )
  end
end
