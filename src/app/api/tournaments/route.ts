import {listTournaments} from "@/lib/tournaments"; export async function GET(){return Response.json(await listTournaments())}
