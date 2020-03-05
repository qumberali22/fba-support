module TransportPlansHelper
  def set_class_for_created_on_fba shipment
    shipment.created_on_fba ? 'fa fa-check' : 'fa fa-times'
  end

  def set_class_for_bol shipment
    shipment.latest_transport_plan.try(:bill_of_lading_enabled) ? 'fa fa-check' : 'fa fa-times'
  end

  def set_class_for_attachment shipment
    shipment.attachment.present? ? 'fa fa-check' : 'fa fa-times'
  end
end
