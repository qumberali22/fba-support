# == Schema Information
#
# Table name: pending_po_indices
#
#  id                         :integer          not null, primary key
#  po_index                   :integer
#  po_name                    :string(255)
#  vendor_id                  :integer
#  created_at                 :datetime         not null
#  updated_at                 :datetime         not null
#  pending_status             :integer          default("")
#  company_address_id         :integer
#  vendor_address_id          :integer
#  tracking_number            :text(65535)
#  invoice_file               :string(255)
#  customer_code              :string(255)
#  po_code                    :string(255)
#  labels_status              :string(255)
#  warehouse_id               :integer
#  labels_error_message       :text(65535)
#  for_bulk_shipment          :boolean          default(FALSE)
#  order_id                   :string(255)
#  charged                    :boolean
#  charged_at                 :datetime
#  distro_stripe_charge_id    :string(255)
#  is_credit_added            :boolean
#  sales_confirmation_sent_at :datetime
#  invoice_approved_at        :datetime
#  is_skip_surcharge          :boolean          default(FALSE)
#  charged_amount             :float(24)
#  credit_issued              :float(24)
#  credit_issued_at           :datetime
#  credit_used                :float(24)
#  charged_by_card            :float(24)
#  warehouse_received_amount  :float(24)
#  received_at                :datetime
#  invoice_urls               :text(65535)
#  received_after_approval    :boolean          default(TRUE)
#  distro_qb_charge_id        :string(255)
#  invoice_number             :string(255)
#  deleted_at                 :datetime
#  marked_as_hide             :boolean          default(FALSE)
#  po_for_distro              :boolean          default(FALSE)
#  expected_delivery_at       :datetime
#  fulfilled_to_work_order    :boolean
#  adjustment_amount          :float(24)
#  adjustment_reason          :text(65535)
#  adjustment_date            :datetime
#  credit_charge              :float(24)        default(0.0)
#  cpo_invoice_urls           :text(65535)
#  case_packed                :boolean
#  distro_user_id             :integer
#  storage_status             :string(255)
#  qb_source_type             :string(255)
#  added_at_for_distro        :datetime
#  invoice_status             :integer          default("UNPAID")
#  po_credit_amount           :float(53)
#
# Indexes
#
#  index_pending_po_indices_on_deleted_at  (deleted_at)
#  index_pending_po_indices_on_order_id    (order_id)
#  index_pending_po_indices_on_vendor_id   (vendor_id)
#

require 'test_helper'

class PendingPoIndicesControllerTest < ActionDispatch::IntegrationTest
  setup do
    @pending_po_index = pending_po_indices(:one)
  end

  test "should get index" do
    get pending_po_indices_url
    assert_response :success
  end

  test "should get new" do
    get new_pending_po_index_url
    assert_response :success
  end

  test "should create pending_po_index" do
    assert_difference('PendingPoIndex.count') do
      post pending_po_indices_url, params: { pending_po_index: {  } }
    end

    assert_redirected_to pending_po_index_url(PendingPoIndex.last)
  end

  test "should show pending_po_index" do
    get pending_po_index_url(@pending_po_index)
    assert_response :success
  end

  test "should get edit" do
    get edit_pending_po_index_url(@pending_po_index)
    assert_response :success
  end

  test "should update pending_po_index" do
    patch pending_po_index_url(@pending_po_index), params: { pending_po_index: {  } }
    assert_redirected_to pending_po_index_url(@pending_po_index)
  end

  test "should destroy pending_po_index" do
    assert_difference('PendingPoIndex.count', -1) do
      delete pending_po_index_url(@pending_po_index)
    end

    assert_redirected_to pending_po_indices_url
  end
end
