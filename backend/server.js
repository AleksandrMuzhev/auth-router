import passport from "passport";
import { Strategy } from "passport-http-bearer";
import bcrypt from "bcrypt";
import { faker } from "@faker-js/faker";
import express from "express";
import * as uuid from "uuid";
import cors from "cors";
import bodyParser from "body-parser";

const generatePlaceholderImage = (text, bgColor = '667eea', textColor = 'ffffff') => {
    return `data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='480' viewBox='0 0 640 480'%3E%3Crect width='640' height='480' fill='%23${bgColor}'/%3E%3Ctext x='320' y='240' font-family='Arial, sans-serif' font-size='32' fill='%23${textColor}' text-anchor='middle' dominant-baseline='central'%3E${encodeURIComponent(text)}%3C/text%3E%3C/svg%3E`;
};

const app = express();

app.use(cors());
app.use(
    bodyParser.json({
        type(req) {
            return true;
        },
    })
);
app.use(function (req, res, next) {
    res.setHeader('Content-Type', 'application/json');
    next();
});

const tokens = new Map();
const users = new Map();
const rounds = 10;

users.set("vasya", {
    id: uuid.v4(),
    login: "vasya",
    name: "Vasya",
    password: bcrypt.hashSync("password", rounds),
    avatar: "https://ui-avatars.com/api/?name=Vasya&background=667eea&color=fff&size=40&bold=true",
});

const news = [
    {
        id: uuid.v4(),
        title: faker.lorem.words(3),
        image: generatePlaceholderImage('News 1', '667eea'),
        content: faker.lorem.paragraph(),
    },
    {
        id: uuid.v4(),
        title: faker.lorem.words(3),
        image: generatePlaceholderImage('News 2', '764ba2'),
        content: faker.lorem.paragraph(),
    },
    {
        id: uuid.v4(),
        title: faker.lorem.words(3),
        image: generatePlaceholderImage('News 3', 'f093fb'),
        content: faker.lorem.paragraph(),
    },
    {
        id: uuid.v4(),
        title: faker.lorem.words(3),
        image: generatePlaceholderImage('News 4', 'f5576c'),
        content: faker.lorem.paragraph(),
    },
];

passport.use(
    new Strategy((token, callback) => {
        const user = tokens.get(token);
        if (user === undefined) {
            return callback(null, false);
        }
        return callback(null, user);
    })
);
const bearerAuth = passport.authenticate("bearer", { session: false });

app.post("/auth", async (req, res) => {
    try {
        const { login, password } = req.body;
        const user = users.get(login);
        if (user === undefined) {
            return res
                .status(400)
                .send(JSON.stringify({ message: "user not found" }));
        }

        const result = await bcrypt.compare(password, user.password);
        if (result === false) {
            return res
                .status(400)
                .send(JSON.stringify({ message: "invalid password" }));
        }
        const token = uuid.v4();
        tokens.set(token, user);
        return res.send(JSON.stringify({ token }));
    } catch (error) {
        console.error(error);
        res.status(500).send(JSON.stringify({ message: "Server internal error" }));
    }
});

app.use(/^\/private\/.*$/, bearerAuth);
app.get("/private/me", async (req, res) => {
    try {
        res.send(
            JSON.stringify({
                id: req.user.id,
                login: req.user.login,
                name: req.user.name,
                avatar: req.user.avatar,
            })
        );
    } catch (error) {
        console.error(error);
        res.status(500).send(JSON.stringify({ message: "Server internal error" }));
    }
});
app.get("/private/news", async (req, res) => {
    try {
        res.send(JSON.stringify(news));
    } catch (error) {
        res.status(500).send(JSON.stringify({ message: "Server internal error" }));
    }
});
app.get("/private/news/:id", async (req, res) => {
    try {
        const [item] = news.filter((o) => o.id === req.params.id);
        if (item === undefined) {
            return res.status(404).send(JSON.stringify({ message: "not found" }));
        }
        res.send(JSON.stringify(item));
    } catch (error) {
        res.status(500).send(JSON.stringify({ message: "Server internal error" }));
    }
});

const port = process.env.PORT || 7070;
app.listen(port, () => console.log(`The server is running on port ${port}.`));