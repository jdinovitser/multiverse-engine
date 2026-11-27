import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";
import { ProjectError } from './lib/project-validation';
import { ZodError } from 'zod';

const app: Express = express();
app.set('trust proxy',1);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(cors({origin:false}));
app.use(express.json({limit:'3mb'}));
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);
app.use((error:unknown,req:express.Request,res:express.Response,_next:express.NextFunction)=>{
  if(error instanceof ProjectError){res.status(error.status).json({error:error.message});return;}
  if(error instanceof ZodError){res.status(400).json({error:'This change could not be validated. Your saved work was not overwritten.',details:error.issues.map(i=>i.message).slice(0,4)});return;}
  req.log.error({error:error instanceof Error?error.message:'unknown'},'Request failed');
  res.status(500).json({error:'The server could not complete this request. Your work has not been marked as saved; please retry.'});
});

export default app;
