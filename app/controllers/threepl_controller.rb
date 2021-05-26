class ThreeplController < ApplicationController
  layout "home"

  def show

  end

  def visitor
    @visitor = Visitor.new(visitor_params)

    if @visitor.save
      flash[:success] = "Added Successfully!"
      UserMailer.notification_about_visitor(@visitor).deliver_now
      redirect_to threepl_path
    else
      flash[:danger] = @visitor.errors.full_messages.join(",")
      redirect_to threepl_path
    end
  end

  private

  def visitor_params
    params.require(:visitor).permit(:user_name, :email)
  end
end