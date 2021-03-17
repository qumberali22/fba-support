namespace :encoded do
  desc "Generate Encode Key using User's email address"
  task generate_key: :environment do
    User.all.each do |user|
      crypt = ActiveSupport::MessageEncryptor.new(ENV["ENCRYPTED_KEY"])
      referral_code = crypt.encrypt_and_sign(user.email)
      user.update(referral_code: referral_code)
      puts "User Email Updated---------------------"
    end
  end
end
