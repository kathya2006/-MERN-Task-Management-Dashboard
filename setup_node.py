import os
import sys
import urllib.request
import zipfile
import shutil
import subprocess

NODE_VERSION = "v20.11.1"
ZIP_URL = f"https://nodejs.org/dist/{NODE_VERSION}/node-{NODE_VERSION}-win-x64.zip"
ZIP_FILE = "node_portable.zip"
TARGET_DIR = ".node"
TEMP_EXTRACT_DIR = ".node_temp"

def download_file(url, filepath):
    print(f"Downloading {url} to {filepath}...")
    headers = {'User-Agent': 'Mozilla/5.0'}
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req) as response, open(filepath, 'wb') as out_file:
        data = response.read()
        out_file.write(data)
    print("Download completed.")

def extract_zip(zip_path, extract_to):
    print(f"Extracting {zip_path} to {extract_to}...")
    with zipfile.ZipFile(zip_path, 'r') as zip_ref:
        zip_ref.extractall(extract_to)
    print("Extraction completed.")

def setup_node():
    # Clean up any existing folders
    if os.path.exists(TARGET_DIR):
        print(f"Removing existing {TARGET_DIR}...")
        shutil.rmtree(TARGET_DIR)
    if os.path.exists(TEMP_EXTRACT_DIR):
        shutil.rmtree(TEMP_EXTRACT_DIR)

    try:
        download_file(ZIP_URL, ZIP_FILE)
        extract_zip(ZIP_FILE, TEMP_EXTRACT_DIR)
        
        # The zip extracts into a folder named node-v20.11.1-win-x64
        extracted_folder_name = f"node-{NODE_VERSION}-win-x64"
        source_dir = os.path.join(TEMP_EXTRACT_DIR, extracted_folder_name)
        
        if not os.path.exists(source_dir):
            raise Exception(f"Expected folder {source_dir} not found after extraction.")
        
        print(f"Moving {source_dir} to {TARGET_DIR}...")
        shutil.move(source_dir, TARGET_DIR)
        
        print("Cleaning up temporary files...")
        if os.path.exists(ZIP_FILE):
            os.remove(ZIP_FILE)
        if os.path.exists(TEMP_EXTRACT_DIR):
            shutil.rmtree(TEMP_EXTRACT_DIR)
            
        print("Checking node version...")
        node_path = os.path.abspath(os.path.join(TARGET_DIR, "node.exe"))
        npm_path = os.path.abspath(os.path.join(TARGET_DIR, "npm.cmd"))
        
        node_ver = subprocess.check_output([node_path, "-v"], text=True).strip()
        npm_ver = subprocess.check_output([npm_path, "-v"], text=True).strip()
        print(f"Node.js portable setup successfully! Version: {node_ver}")
        print(f"npm Version: {npm_ver}")
        
    except Exception as e:
        print(f"Error occurred during Node setup: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    setup_node()
