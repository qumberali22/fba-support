class RolloutEmailForDropShipMappingService < ApplicationService
  def self.send_email_to_drop_ship_mapping
    User.joins(:drop_ship_mappings).distinct.where(drop_ship_mappings: {error_message: 'Amazon Keys not valid!'}).each do |user|
      UserMailer.rollout_email_for_drop_ship_mapping(user.full_name, user.email).deliver_now
    end
  end
end