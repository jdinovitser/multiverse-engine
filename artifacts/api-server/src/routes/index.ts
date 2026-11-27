import { Router, type IRouter } from "express";
import healthRouter from "./health";
import projectsRouter from './multiverse-projects';
import { anonymousIdentity,parseAnonymousCookie } from '../middlewares/anonymous';
import artRouter,{featuredArtRouter} from './multiverse-art';

const router: IRouter = Router();

router.use(healthRouter);
router.use('/multiverse',featuredArtRouter);
router.use('/multiverse',parseAnonymousCookie,anonymousIdentity,projectsRouter,artRouter);

export default router;
