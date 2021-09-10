# frozen_string_literal: true

# Miscellaneous Charge API V2
class Api::V2::MiscellaneousChargesController < ActionController::API
  before_action :authenticate_user!
  impersonates :user

  def index
    miscellaneous_charges = current_user.miscellaneous_charges
    render json: { success: true, miscellaneous_charges: miscellaneous_charges.page(params[:page_number] || 1)
                                                                              .per(params[:per_page] || 10),
                   miscellaneous_charges_count: miscellaneous_charges.count }
  end

  def update
    @miscellaneous_charge = MiscellaneousCharge.find(params[:id])
    response = if @miscellaneous_charge.update(miscellaneous_charge_params)
                 { success: true, message: 'Miscellaneous Charges Updated Successfully!' }
               else
                 { success: true, message: @miscellaneous_charge.errors.full_messages.join(', ') }
               end

    render json: response
  end

  def create
    @miscellaneous_charge = MiscellaneousCharge.new(miscellaneous_charge_params)
    @miscellaneous_charge.user = current_user
    response = if @miscellaneous_charge.save
                 { success: true, message: 'Miscellaneous Charges Added Successfully!' }
               else
                 { success: true, message: @miscellaneous_charge.errors.full_messages.join(', ') }
               end
    render json: response
  end

  def destroy
    @miscellaneous_charge = MiscellaneousCharge.find(params[:id])
    @miscellaneous_charge.destroy
    render json: { success: true, message: 'Deleted Successfully!' }
  end

  private

  def miscellaneous_charge_params
    params[:miscellaneous_charge] = JSON.parse params[:miscellaneous_charge] rescue params[:miscellaneous_charge]
    params.require(:miscellaneous_charge).permit(
      :description,
      :amount,
      :charged_at,
      :channel
    )
  end
end
