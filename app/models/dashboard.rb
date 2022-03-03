class Dashboard < ApplicationRecord
  belongs_to :user
  def receive_percentage
    received_unit_percentage = (recieved_unit - recieved_shipment) / recieved_unit
    recent_shipment_percentage = recieved_shipment / recieved_unit
    { received_unit_percentage: received_unit_percentage * 100, recent_shipment_percentage: recent_shipment_percentage * 100 }
  end

  def as_json(options ={response_for_graphs: false})
    super.tap do |hash|
      unless options[:response_for_graphs]
        hash['received_unit_percentage'] = receive_percentage[:received_unit_percentage] 
        hash['recent_shipment_percentage'] = receive_percentage[:recent_shipment_percentage]
      end
    end
  end
end
