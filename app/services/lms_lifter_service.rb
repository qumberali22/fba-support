class LmsLifterService
  def initialize(user)
    @user = user
    @course_id = 1381
  end

  def generate_membership
    begin
      payload = { email: @user.email, username: @user.user_name,
                  password: @user.generate_temp_password,
                  registered_date: @user.created_at.strftime("%Y-%m-%d %H:%M:%S"),
                  first_name: @user.first_name, last_name: @user.last_name,
                  nickname: @user.first_name, name: @user.full_name,
                  roles: [ "student" ]
                }
      response = HTTParty.post('https://thefbamachine.com/wp-json/llms/v1/students/',
                               body: payload.to_json, basic_auth: auth,
                               headers: { 'Content-Type' => 'application/json', }
                              )
      puts response
      if response["code"].blank?
        @user.update(lms_student_id: response['id'])
        enrollment_response = HTTParty.post("https://thefbamachine.com/wp-json/llms/v1/students/#{@user.lms_student_id}/enrollments/#{@course_id}",
                                       basic_auth: auth,
                                       headers: { 'Content-Type' => 'application/json', } )
        UserMailer.notify_for_lms_lifter(@user).deliver_now if enrollment_response["post_id"]
      else
        ActionMailer::Base.mail(from: UserMailer.default[:from],
                                to: ["usama.nasir@qbatch.com", "waqas.awan@qbatch.com"],
                                subject: "Problem in LMS Lifter",
                                body: "LMS LIFTER ERROR FOR #{@user.email}: #{response["code"]} - #{response["message"]}").deliver_now
      end
    rescue => e
      trigger_exception_mail_to_devs(e)
    end
  end

  def get_membership
    return {success: false, message: "User is not yet signed up on LMS"} if @user.lms_student_id.blank?

    begin
      response = HTTParty.get("https://thefbamachine.com/wp-json/llms/v1/students/#{@user.lms_student_id}",
                              basic_auth: auth, headers: { 'Content-Type' => 'application/json'})
    rescue => e
      trigger_exception_mail_to_devs(e)
    end
  end

  def delete_membership
    begin
      response = HTTParty.delete(
        "https://thefbamachine.com/wp-json/llms/v1/students/#{@user.lms_student_id}",
        basic_auth: auth,
        headers: {
          'Content-Type' => 'application/json',
        }
      )
      @user.update(lms_student_id: nil)
    rescue => e
      trigger_exception_mail_to_devs(e)
    end
  end

  private

  def auth
    return {
      username: ENV["LMS_LIFTER_KEY"], password: ENV["LMS_LIFTER_SECRET"]
    }
  end

  def trigger_exception_mail_to_devs(exception)
    ExceptionNotifier.notify_exception(
      exception,
      data: { error: exception.message.first(200)}
    )
  end
end
