class Api::V2::UsersController < ActionController::API
  before_action :authenticate_user!
  impersonates :user

  def index
    if current_user.admin?
      @users = User.all
      total_records = @users.count
      @users = @users.page(params[:page] || 1).per(params[:per_page] || 10)
      response = {
        users: @users,
        total_records: total_records
      }
    else
      response = {
        status: 404,
        message: "You are not allowed to do this action",
        users: []
      }
    end
    render json: response
  end

  def add_vendor
    user = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    vendor = user.vendors.create(vendor_params)
    if vendor.save
      response = {
        vendor: vendor,
        message: "Vendor Created successfully!",
        status: 200
      }
    else
      response = {
        message: vendor.errors.full_messages,
        status: 404
      }
    end
    render json: response
  end

  def remove_account
    user = User.find_by(id: params[:id]).presence || current_user
    user.destroy
    render json: ({
      success: true,
      user: user
    }), status: 200
  end

  def all_users
    users = if current_user.admin? || current_user.owner_worker?
              User.all
            elsif current_user.is_affiliate_manager?
              current_user.affiliates
            elsif current_user.worker_of_affiliate?
              current_user.warehouse_manager.affiliates
            else
              []
            end
    render json: {success: true, users: users.as_json({for_drop_down: true})}
  end

  def add_credit
    ((render json: {status: false, message: 'Missing Parameter!'}, status: 422);return) if params[:credit_amount].nil?
    user = User.find(params[:id])
    user.update_attributes(credit_amount: user.credit_amount.to_f + params[:credit_amount].to_f)
    ppoi = PendingPoIndex.find(params[:pending_po_index_id])
    ppoi.update(is_credit_added: true)
    render json: {status: true, message: 'Updated Successfully!', pending_po_index: ppoi.as_json(), user: user}, status: 200
  end

  def add_lms_id
    current_user.update(lms_student_id: params[:lms_student_id])
    UserMailer.notify_for_lms_lifter(current_user).deliver_now
    render json: {status: true, message: 'Success'}, status: 200
  end

  private

  def vendor_params
    params[:vendor] = JSON.parse(params[:vendor]);
    params.require(:vendor).permit(:name)
  end

end
