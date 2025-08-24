import express from 'express';
import bodyParser from 'body-parser';
import path from 'path';
import { Low, JSONFile } from 'lowdb';

const app = express();
const port = 3000;

// Initialize the database
const adapter = new JSONFile('db.json');
const db = new Low(adapter);

// Ensure the database has an initial structure
await db.read();
db.data ||= { users: [], posts: [], follows: [] };
await db.write();

// Middleware
app.set('view engine', 'ejs');
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(process.cwd(), 'public')));

// Routes

// Home route
app.get('/', async (req, res) => {
    await db.read();
    const posts = db.data.posts || [];
    res.render('index', { posts });
});

// User profile route
app.get('/user/:username', async (req, res) => {
    await db.read();
    const username = req.params.username;
    const userPosts = db.data.posts.filter(post => post.user === username);
    res.render('profile', { username, posts: userPosts });
});

// Follow user route
app.post('/follow', async (req, res) => {
    const { follower, followee } = req.body;
    await db.read();

    const alreadyFollowing = db.data.follows.some(f => f.follower === follower && f.followee === followee);
    if (!alreadyFollowing) {
        db.data.follows.push({ follower, followee });
        await db.write();
    }
    res.redirect(`/user/${followee}`);
});

// Post content
app.post('/post', async (req, res) => {
    const { user, content } = req.body;
    await db.read();
    db.data.posts.push({ user, content });
    await db.write();
    res.redirect('/');
});

// Start the server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
