function Heart({ className, style }) {
  return (
    <svg className={className} style={style} viewBox="0 0 100 90" aria-hidden="true">
      <path
        fill="currentColor"
        d="M50 88C22 66 2 50 2 27 2 11 14 2 27 2c11 0 19 6 23 14C54 8 62 2 73 2c13 0 25 9 25 25 0 23-20 39-48 61Z"
      />
    </svg>
  )
}

export default Heart
