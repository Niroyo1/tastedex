import { Media } from "@/types/media";

export default function Hero({game}:{game:Media}){

    return(

        <div

            className="relative h-72 overflow-hidden rounded-2xl"

        >

            <img

                src={game.banner}

                className="absolute inset-0 h-full w-full object-cover"

            />

            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent"/>

            <div className="absolute bottom-8 left-8">

                <p className="text-zinc-400">

                    Continue Playing

                </p>

                <h1 className="mt-2 text-5xl font-bold">

                    {game.title}

                </h1>

                <div className="mt-4 flex gap-6">

                    <span>{game.hoursPlayed} Hours</span>

                    <span>⭐ {game.score}</span>

                    <span>{game.year}</span>

                </div>

            </div>

        </div>

    )

}