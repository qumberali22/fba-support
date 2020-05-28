[ "Profit", "BuyBox Price", "Fba Fee", "Prep Fee", "Commission Fee", "Storage Fee"]

[pending_po.bundle_profit, pending_po.vendoritem.vendorasin.try(:buyboxprice).to_f, pending_po.vendoritem.vendorasin.try(:fbafee).to_f, pending_po.vendoritem.prep_fee, pending_po.vendoritem.vendorasin.try(:commissiionfee).to_f, pending_po.vendoritem.current_storage_fee]