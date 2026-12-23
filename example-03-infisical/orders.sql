\getenv orders_password ORDERS_PASSWORD
CREATE ROLE orders_reader LOGIN PASSWORD :'orders_password';
CREATE DATABASE orders;
REVOKE CONNECT ON DATABASE infisical FROM PUBLIC;
\connect orders
CREATE TABLE orders (created_at timestamp NOT NULL);
INSERT INTO orders VALUES (current_date - 1), (current_date - 1), (current_date);
GRANT SELECT ON orders TO orders_reader;
