CREATE DATABASE IF NOT EXISTS auction_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE auction_test;
SET NAMES utf8mb4;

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
  image_url VARCHAR(255) NULL,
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

INSERT INTO customers (id, first_name, last_name, email, phone)
VALUES
  (1, 'Anna', 'Andersson', 'anna@example.com', '070-111 11 11'),
  (2, 'Bo', 'Berg', 'bo@example.com', '070-222 22 22'),
  (3, 'Carla', 'Carlsson', 'carla@example.com', '070-333 33 33'),
  (4, 'Ronny', 'Nilsson', 'ronny@example.com', '075-3146762'),
  (5, 'Amanda', 'Svensson', 'amanda@example.com', '071-2245878'),
  (6, 'Rita', 'Tirvonen', 'rita@example.com', '076-3284752'),
  (7, 'Greta', 'Thersson', 'greta@example.com', '078-6584893'),
  (8, 'Simon', 'Simonsson', 'simon@example.com', '070-43395082'),
  (9, 'Zlatan', 'Ibrahimovic', 'zlatan@example.com', '073-44446297')
ON DUPLICATE KEY UPDATE
  first_name = VALUES(first_name),
  last_name = VALUES(last_name),
  email = VALUES(email),
  phone = VALUES(phone);

INSERT INTO cars (id, seller_customer_id, brand, model, model_year, mileage_km, color)
VALUES
  (1, 1, 'Volvo', 'V60', 2019, 82000, 'Blue'),
  (2, 2, 'BMW', '320i', 2018, 91000, 'Black'),
  (3, 3, 'Tesla', 'Model 3', 2021, 38000, 'White'),
  (4, 4, 'Audi', 'TT', 2023, 29000, 'White'),
  (5, 5, 'Porsche', '911', 2005, 54000, 'Orange'),
  (6, 6, 'Mercedes-Benz', 'AMG', 2014, 34000, 'Black'),
  (7, 7, 'Volvo', 'V70', 2018, 27000, 'Navy'),
  (8, 8, 'FIAT', '500', 2012, 13000, 'Red'),
  (9, 9, 'BMW', 'M3', 2002, 87000, 'Gray')
ON DUPLICATE KEY UPDATE
  seller_customer_id = VALUES(seller_customer_id),
  brand = VALUES(brand),
  model = VALUES(model),
  model_year = VALUES(model_year),
  mileage_km = VALUES(mileage_km),
  color = VALUES(color);

UPDATE cars SET image_url = '/images/volvoV60.jpg' WHERE id = 1;
UPDATE cars SET image_url = '/images/bmw320i.jpeg' WHERE id = 2;
UPDATE cars SET image_url = '/images/teslaModel3.jpg' WHERE id = 3;
UPDATE cars SET image_url = '/images/audiTT.jpg' WHERE id = 4;
UPDATE cars SET image_url = '/images/porsche911.jpg' WHERE id = 5;
UPDATE cars SET image_url = '/images/mercedesAMG.jpg' WHERE id = 6;
UPDATE cars SET image_url = '/images/volvoV70.jpeg' WHERE id = 7;
UPDATE cars SET image_url = '/images/fiat500.jpg' WHERE id = 8;
UPDATE cars SET image_url = '/images/bmw2002.jpg' WHERE id = 9;

INSERT INTO auctions (id, car_id, title, description, starting_price, reserve_price, start_time, end_time, status)
VALUES
  (1, 1, 'Volvo V60 2019', 'Vardagsbil i gott skick', 120000.00, 130000.00, NOW(), DATE_ADD(NOW(), INTERVAL 5 DAY), 'active'),
  (2, 2, 'BMW 320i 2018', 'Nya bromsar och vinterdack', 98000.00, 110000.00, NOW(), DATE_ADD(NOW(), INTERVAL 3 DAY), 'active'),
  (3, 3, 'Tesla Model 3 2021', 'Long Range, full servicehistorik', 260000.00, 280000.00, NOW(), DATE_ADD(NOW(), INTERVAL 7 DAY), 'active'),
  (4, 4, 'Audi TT 2023', 'Supersnygg Audi med gott om liv kvar', 300000.00, 330000.00, NOW(), DATE_ADD(NOW(), INTERVAL 5 DAY), 'active'),
  (5, 5, 'Porsche 911 2005', 'Sportbil som funkar lika bra idag som vid lansering', 200000.00, 220000.00, NOW(), DATE_ADD(NOW(), INTERVAL 5 DAY), 'active'),
  (6, 6, 'Mercedes-Benz AMG 2013', 'Äg vägarna med denna klassiska Mercedes', 240000.00, 260000.00, NOW(), DATE_ADD(NOW(), INTERVAL 5 DAY), 'active'),
  (7, 7, 'Volvo V70 2018', 'Snygg Volvo som verkligen imponerar i vardagen', 215000.00, 230000.00, NOW(), DATE_ADD(NOW(), INTERVAL 5 DAY), 'active'),
  (8, 8, 'FIAT 500 2012', 'Smidig liten FIAT som helt enkelt gör jobbet', 95000.00, 105000.00, NOW(), DATE_ADD(NOW(), INTERVAL 5 DAY), 'active'),
  (9, 9, 'BMW M3 2002', 'En jätte klassisk BMW som aldrig blir gammal', 40000.00, 55000.00, NOW(), DATE_ADD(NOW(), INTERVAL 5 DAY), 'active')
ON DUPLICATE KEY UPDATE
  car_id = VALUES(car_id),
  title = VALUES(title),
  description = VALUES(description),
  starting_price = VALUES(starting_price),
  reserve_price = VALUES(reserve_price),
  start_time = VALUES(start_time),
  end_time = VALUES(end_time),
  status = VALUES(status);

INSERT INTO bids (id, auction_id, customer_id, amount)
VALUES
  (1, 1, 2, 121000.00),
  (2, 1, 3, 123500.00),
  (3, 2, 1, 100000.00)
ON DUPLICATE KEY UPDATE
  auction_id = VALUES(auction_id),
  customer_id = VALUES(customer_id),
  amount = VALUES(amount);