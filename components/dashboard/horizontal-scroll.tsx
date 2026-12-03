interface Props{

    children:React.ReactNode;

}

export default function HorizontalScroll({children}:Props){

    return(

        <div className="flex gap-5 overflow-x-auto pb-2">

            {children}

        </div>

    )

}