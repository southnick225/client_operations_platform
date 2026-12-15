import expressApp from 'express';

const app = expressApp();


app.use('/', (req, res, next) => {
    res.json({message: "Connected!"})
});

export default app;