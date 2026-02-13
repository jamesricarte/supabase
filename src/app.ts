import express, { Request, Response } from "express";
import v1Routes from "./routes/v1";
require("dotenv").config();

import { supabase } from "./config/supabaseClient";
import { Database } from "./database.types";

const app = express();

app.use(express.json());

app.use("/api/v1", v1Routes);

// Smooties table
app.post("/smootie", async (req: Request, res: Response) => {
  const { title, method, rating } = req.body;

  const { data, error } = await supabase
    .from("smooties")
    .insert([{ title, method, rating }])
    .select();

  if (error) return res.send(error);

  res.send(data);
});

app.get("/smooties", async (req: Request, res: Response) => {
  const { data, error } = await supabase.from("smooties").select();

  if (error) return res.send(error);

  res.send(data);
});

type smootieInsert = Database["public"]["Tables"]["smooties"]["Insert"];

app.get("/smootie/:id", async (req: Request, res: Response) => {
  const { id } = req.params as { id: string };

  const parsedId = parseInt(id);

  if (!id) return res.send("Invalid id");

  const { data, error } = await supabase
    .from("smooties")
    .select()
    .eq("id", parsedId)
    .single();

  if (error) return res.send(error);

  res.send(data);
});

app.put("/smootie/:id", async (req: Request, res: Response) => {
  const { id } = req.params as { id: string };
  const { title, method, rating } = req.body;

  const parsedId = parseInt(id);

  if (!id) return res.send("Invalid id");

  const { data, error } = await supabase
    .from("smooties")
    .update({ title, method, rating })
    .eq("id", parsedId)
    .select()
    .single();

  if (error) return res.send(error);

  res.send(data);
});

app.delete("/smootie/:id", async (req: Request, res: Response) => {
  const { id } = req.params as { id: string };

  const parsedId = parseInt(id);

  if (!id) return res.send("Invalid id");

  const { data, error } = await supabase
    .from("smooties")
    .delete()
    .eq("id", parsedId)
    .select()
    .single();

  if (error) return res.send(error);

  res.send(data);
});

//Ordering
app.get("/smooties/order", async (req: Request, res: Response) => {
  const { orderBy = "created_by", isAscending = false } = req.body;

  const { data, error } = await supabase
    .from("smooties")
    .select()
    .order(orderBy, { ascending: isAscending });

  if (error) return res.send(error);

  res.send(data);
});

// Orders table
// Functions
app.post("/order/function", async (req, res) => {
  try {
    const { data, error } = await supabase.rpc("increment", {
      order_id: "f8518d6e-f1db-4c43-a95f-950701ce44a8",
    });

    if (error) {
      console.error(error);
      return res.send(error);
    }

    res.send("Success");
    console.log(data);
  } catch (error) {
    console.error(error);
    res.send(error);
  }
});

export default app;
