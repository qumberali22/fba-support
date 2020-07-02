LABELING_CHARGES = (Time.now > "20 April 2020".to_date.end_of_day) ? 0.34 : 0.22
BUBBLE_CHARGES = 0.80
POLYBAG_CHARGES = 0.46
BOX_CHARGES = 1.5
TAPING_CHARGES = 0.22
QUANTITY_IN_CASE_CHARGES = 0.46
ACTION_URL_FOR_REPRICER = Rails.env.development? ? "http://localhost:3300/local/" : "https://0i0xs9l037.execute-api.us-west-2.amazonaws.com/prod/"
