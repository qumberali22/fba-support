class ThreeplController < ApplicationController
  layout "home"

  def show

  end

  def visitor
    @visitor = Visitor.new(visitor_params)

    if @visitor.save
      flash[:success] = "Added Successfully!"
    else
      error_message = @visitor.errors.full_messages.join(",")
      flash[:danger] = error_message = "This email has already been registered for 3PL" if error_message.include?("Email has already been taken")
    end
    redirect_to threepl_path
  end

  private

  def visitor_params
    params.require(:visitor).permit(:user_name, :email)
  end
end