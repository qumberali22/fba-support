class VisitorsController < ApplicationController


  def create
    @visitor = Visitor.new(visitor_params)

    if @visitor.save
      flash[:notice] = "Added Successfully!"
      UserMailer.notification_about_visitor(@visitor).deliver_now
      redirect_to threepl_path
    else
      flash[:error] = @visitor.errors.full_messages.join(",")
    end
  end

  private

  def visitor_params
    params.require(:visitor).permit(:user_name, :email)
  end
end
