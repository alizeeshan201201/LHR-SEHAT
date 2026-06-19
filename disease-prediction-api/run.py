from app import create_app  # adjust to your actual factory/import

app = create_app()  # or however your app object is created

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=True)