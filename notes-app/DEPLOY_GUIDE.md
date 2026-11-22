# 🚀 Deploying Scribe & Quill to Render.com

Deploy your notes application to Render.com with a permanent, secure `https://...` address for free.

---

### Step 1: Create a New Repository on GitHub

1. Go to [github.com/new](https://github.com/new).
2. Set **Repository name** (e.g. `notes-app` or `scribe-and-quill`).
3. Set the visibility to **Public** (or Private).
4. Leave **"Add a README file" unchecked** (the repository already has one).
5. Click **Create repository**.
6. Copy the repository URL (e.g. `https://github.com/your-username/notes-app.git`).

---

### Step 2: Push Your Code to GitHub

You can either:
- **Option A (Easiest)**: Double-click **`push_to_github.bat`** in the project folder and paste your repository URL.
- **Option B (Command Line)**: Run the following in your terminal:
  ```powershell
  cd "d:\MY PROJECTS\notes-app"
  git remote add origin https://github.com/your-username/notes-app.git
  git branch -M main
  git push -u origin main
  ```

---

### Step 3: Deploy on Render.com (100% Free)

1. Go to [dashboard.render.com](https://dashboard.render.com) and sign in (you can sign in with your GitHub account).
2. Click the **+ New** button in the top bar and select **Web Service**.
3. Choose **Build and deploy from a Git repository** and connect your `notes-app` repository.
4. Render will detect the repository settings. Ensure the following:
   - **Name**: `scribe-quill` (or your chosen name)
   - **Region**: Choose the closest region to you
   - **Branch**: `main`
   - **Runtime**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `gunicorn app:app`
   - **Instance Type**: **Free**
5. Click **Deploy Web Service** at the bottom of the page.

---

### 🎉 Your App is Live!

Within 1–2 minutes, Render will build and deploy your app. You will receive a live URL:
```
https://your-app-name.onrender.com
```
Anyone can visit this URL on desktop or mobile!
