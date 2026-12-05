# KhetMitra: 3-minute demo

A path for presenting the app to judges. It needs no typing until the advisor question.

## Before you start

- Open the live URL once, 10 minutes before. On Render's free plan the backend sleeps after 15 minutes idle, and the first request takes 30 to 60 seconds. Opening `https://<render-service>.onrender.com/health` wakes it.
- Check that the data jobs ran today: **Actions** tab, `ingest-mandi` and `ingest-weather` are green.
- Use a laptop at 1280 px or wider; the tabs move into the header there. On a phone the tabs are at the bottom.
- Have a photo of a diseased leaf (for example wheat rust or cotton leaf curl) ready on the laptop.
- Keep the backup screenshots open in another tab: `/mnt/project-files/plans/screens/5b/` in the project, or take fresh ones with the steps below.

## The script

| Time | Do | Say |
|---|---|---|
| 0:00 | Open the URL. | "KhetMitra means farm friend. It gives advice for one farmer's own field, and it never makes up a number." |
| 0:10 | Tap **Try with a sample farm**. | "A judge shouldn't have to fill in a form. This makes a real account with a sample farm. A farmer gets a 3-step setup instead." |
| 0:20 | Follow the 3 guide cards on **Today**, then tap **Got it**. | "Wheat near Indore, sown 30 days ago. The stage comes from the heat the crop has received at this field, not from the calendar." |
| 0:40 | Tap **How we know** under **Water**. | "Every number has its inputs and source. This is an FAO-56 soil water balance: water used, rain, the forecast, and days until stress." |
| 1:00 | Switch the language to **हिन्दी** in the header. | "Six languages: English, Hindi, Marathi, Gujarati, Kannada and Telugu." |
| 1:10 | Go to **Advisor** and ask "इस हफ़्ते पानी कब दूँ?" ("When should I water this week?"). Then ask "और अगली अवस्था में?" ("And at the next stage?"). | "The answer uses this farm's stage, weather and prices. The follow-up works because the advisor remembers the conversation. The badge shows how well the answer is grounded, and the chips are its sources." |
| 1:50 | Attach the leaf photo and send it. | "The disease check runs on the photo. If it isn't sure, it says so and suggests contacting the local KVK." |
| 2:20 | Go to **Prices**. | "It opens on the nearest mandi with this crop. The dots are daily reports, the line is the trend, and gaps are shown, not filled in." |
| 2:40 | Tap **Should I sell?** | "Hold-or-sell maths with storage cost. Where there is no official cost benchmark, it says so instead of guessing." |
| 2:55 | Back to **Today**. | "One screen a farmer can check every morning." |

## If something fails on stage

- **A card says it could not load**: tap **Retry** on the card. If the backend is asleep, the second try works.
- **The advisor is slow**: the first question after a cold start can take 20 seconds. Keep talking about the "How we know" sheet while it loads.
- **The AI model is down**: the advisor still answers from the computed farm data and shows a notice that the model could not be reached. Point this out as a feature: the app degrades honestly.
- **No network**: switch to the backup screenshots.

## Taking fresh backup screenshots

Sign in with the sample farm, close the guide, and take these: sign-in page, Today with the guide, Today, the Water "How we know" sheet, Advisor with one answer, Prices.
