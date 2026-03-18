CREATE DATABASE IF NOT EXISTS auction_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE auction_app;

CREATE TABLE IF NOT EXISTS customers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(40) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cars (
  id INT AUTO_INCREMENT PRIMARY KEY,
  seller_customer_id INT NULL,
  brand VARCHAR(100) NOT NULL,
  model VARCHAR(120) NOT NULL,
  model_year SMALLINT NOT NULL,
  mileage_km INT NOT NULL,
  color VARCHAR(50) NULL,
  vin VARCHAR(40) NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_cars_seller FOREIGN KEY (seller_customer_id) REFERENCES customers(id)
);

CREATE TABLE IF NOT EXISTS auctions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  car_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NULL,
  starting_price DECIMAL(10,2) NOT NULL,
  reserve_price DECIMAL(10,2) NULL,
  start_time DATETIME NOT NULL,
  end_time DATETIME NOT NULL,
  status ENUM('draft', 'active', 'ended', 'cancelled') NOT NULL DEFAULT 'active',
  winner_customer_id INT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_auctions_car FOREIGN KEY (car_id) REFERENCES cars(id),
  CONSTRAINT fk_auctions_winner FOREIGN KEY (winner_customer_id) REFERENCES customers(id)
);

CREATE TABLE IF NOT EXISTS bids (
  id INT AUTO_INCREMENT PRIMARY KEY,
  auction_id INT NOT NULL,
  customer_id INT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_bids_auction FOREIGN KEY (auction_id) REFERENCES auctions(id),
  CONSTRAINT fk_bids_customer FOREIGN KEY (customer_id) REFERENCES customers(id),
  INDEX idx_bids_auction_amount (auction_id, amount),
  INDEX idx_bids_auction_created (auction_id, created_at)
);

CREATE TABLE IF NOT EXISTS transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  auction_id INT NOT NULL,
  bid_id INT NULL,
  amount DECIMAL(10,2) NOT NULL,
  transaction_type ENUM('bid_placed', 'auction_settled', 'refund') NOT NULL,
  status ENUM('pending', 'completed', 'failed') NOT NULL DEFAULT 'completed',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_transactions_auction FOREIGN KEY (auction_id) REFERENCES auctions(id),
  CONSTRAINT fk_transactions_bid FOREIGN KEY (bid_id) REFERENCES bids(id),
  INDEX idx_transactions_auction (auction_id)
);

INSERT INTO customers (first_name, last_name, email, phone)
VALUES
  ('Anna', 'Andersson', 'anna@example.com', '070-111 11 11'),
  ('Bo', 'Berg', 'bo@example.com', '070-222 22 22'),
  ('Carla', 'Carlsson', 'carla@example.com', '070-333 33 33')
ON DUPLICATE KEY UPDATE email = VALUES(email);

INSERT INTO cars (seller_customer_id, brand, model, model_year, mileage_km, color, vin)
VALUES
  (1, 'Volvo', 'V60', 2019, 82000, 'Blue', 'YV1ZW8TK0K1234567'),
  (2, 'BMW', '320i', 2018, 91000, 'Black', 'WBA8A9101J6543210'),
  (3, 'Tesla', 'Model 3', 2021, 38000, 'White', '5YJ3E1EA7MF123456')
ON DUPLICATE KEY UPDATE vin = VALUES(vin);

INSERT INTO auctions (car_id, title, description, starting_price, reserve_price, start_time, end_time, status)
VALUES
  (1, 'Volvo V60 2019', 'Vardagsbil i gott skick', 120000.00, 130000.00, NOW(), DATE_ADD(NOW(), INTERVAL 5 DAY), 'active'),
  (2, 'BMW 320i 2018', 'Nya bromsar och vinterdack', 98000.00, 110000.00, NOW(), DATE_ADD(NOW(), INTERVAL 3 DAY), 'active'),
  (3, 'Tesla Model 3 2021', 'Long Range, full servicehistorik', 260000.00, 280000.00, NOW(), DATE_ADD(NOW(), INTERVAL 7 DAY), 'active');

INSERT INTO bids (auction_id, customer_id, amount)
VALUES
  (1, 2, 121000.00),
  (1, 3, 123500.00),
  (2, 1, 100000.00);