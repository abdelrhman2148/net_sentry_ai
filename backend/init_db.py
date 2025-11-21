import database
print("Creating tables...")
database.Base.metadata.create_all(bind=database.engine)
print("Tables created.")
